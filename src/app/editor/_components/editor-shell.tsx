"use client";

import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useSearchParams } from "next/navigation";
import * as React from "react";

import { cn } from "@/lib/utils";

import { type EditorKey } from "./editor-keys";

import { ConfigPanel } from "./config-panel";
import {
  type CanvasGroup,
  CanvasCardPreview,
  CanvasGroupPreview,
  type CustomSection,
  EditorCanvas,
  type CanvasItem,
  type LaneIndex,
} from "./editor-canvas";
import { EditorTopBar } from "./editor-top-bar";
import {
  initialPlacedModuleIds,
  kindLabel,
  modulesById,
  paletteModules,
  type ModuleDef,
  type ModuleKind,
} from "./modules";
import { GridSizePicker } from "./grid-size-picker";
import { ModulePalette, PaletteCardPreview } from "./module-palette";
import { type OutlineTab, OutlineCanvas } from "./outline-canvas";

const GRID_MAX = 4;
const clampLane = (n: number): LaneIndex =>
  Math.max(0, Math.min(GRID_MAX - 1, n)) as LaneIndex;

const parseCanvasRoot = (
  id: unknown
): { row: LaneIndex; col: LaneIndex } | null => {
  if (typeof id !== "string") return null;
  const m = id.match(/^canvas-root-r(\d)-c(\d)$/);
  if (!m) return null;
  const r = Number(m[1]);
  const c = Number(m[2]);
  if (r < 0 || r >= GRID_MAX || c < 0 || c >= GRID_MAX) return null;
  return { row: r as LaneIndex, col: c as LaneIndex };
};

let keyCounter = 0;
const nextKey = (id: string) => `${id}-k${++keyCounter}`;

type DragState =
  | { source: "palette"; module: ModuleDef }
  | { source: "canvas"; item: CanvasItem }
  | {
      source: "canvas-group";
      group: CanvasGroup;
      lane?: LaneIndex;
      row?: LaneIndex;
    };

const PALETTE_MIN = 220;
const PALETTE_MAX = 480;
const PANEL_MIN = 240;
const PANEL_MAX = 480;

const INITIAL_KIND_ORDER: ModuleKind[] = [
  "display",
  "input",
  "navigation",
  "grading",
];

const INITIAL_OPEN_KINDS: ModuleKind[] = ["display", "input"];

const kindTabLabel: Record<ModuleKind, string> = {
  display: "Display",
  input: "Input",
  navigation: "Navigation",
  grading: "Grading",
};

export function EditorShell() {
  const searchParams = useSearchParams();
  const layoutKey = (searchParams.get("layout") as EditorKey | null) ?? "baseline";
  const isTwoColumn = layoutKey === "two-column";
  const isThreeColumn = layoutKey === "ide";
  const isGrid = layoutKey === "grid";
  const isMultiColumn = isTwoColumn || isThreeColumn;
  const isMultiCell = isMultiColumn || isGrid;
  const isSingleColumn = layoutKey === "baseline";
  const isOutline = layoutKey === "outline";
  const laneCount: 1 | 2 | 3 = isThreeColumn ? 3 : isTwoColumn ? 2 : 1;
  const [gridRows, setGridRows] = React.useState<number>(2);
  const [gridCols, setGridCols] = React.useState<number>(2);

  const [mode, setMode] = React.useState<"edit" | "preview">("edit");
  const [placed, setPlaced] = React.useState<CanvasItem[]>(() =>
    initialPlacedModuleIds
      .map((id) => modulesById[id])
      .filter((m): m is ModuleDef => Boolean(m))
      .map((m) => ({ ...m, key: nextKey(m.id), lane: 0 as LaneIndex }))
  );
  const [laneTitles, setLaneTitles] = React.useState<string[][]>(() =>
    Array.from({ length: GRID_MAX }, () =>
      Array.from({ length: GRID_MAX }, () => "")
    )
  );
  const setLaneTitle = React.useCallback(
    (idx: LaneIndex, title: string, row: LaneIndex = 0) =>
      setLaneTitles((prev) => {
        if (prev[row]?.[idx] === title) return prev;
        const next = prev.map((r) => r.slice());
        next[row][idx] = title;
        return next;
      }),
    []
  );
  const [kindOrder, setKindOrder] =
    React.useState<ModuleKind[]>(INITIAL_KIND_ORDER);
  const [paletteOrder, setPaletteOrder] =
    React.useState<ModuleDef[]>(paletteModules);
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);
  const [panelOpen, setPanelOpen] = React.useState(true);
  const [customSections, setCustomSections] = React.useState<
    { id: string; lane: LaneIndex; row?: LaneIndex; title: string }[]
  >([]);
  const [openSections, setOpenSections] = React.useState<Set<string>>(
    new Set()
  );
  const setSectionOpen = React.useCallback(
    (id: string, open: boolean) =>
      setOpenSections((prev) => {
        const has = prev.has(id);
        if (open && has) return prev;
        if (!open && !has) return prev;
        const next = new Set(prev);
        if (open) next.add(id);
        else next.delete(id);
        return next;
      }),
    []
  );
  const sectionCounterRef = React.useRef(0);
  const addSection = React.useCallback(
    (lane: LaneIndex, row: LaneIndex = 0) => {
      sectionCounterRef.current += 1;
      const id = `sec-${sectionCounterRef.current}`;
      setCustomSections((prev) => [
        ...prev,
        { id, lane, row, title: `Section ${sectionCounterRef.current}` },
      ]);
      setOpenSections((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    },
    []
  );
  const renameSection = React.useCallback((id: string, title: string) => {
    setCustomSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title } : s))
    );
  }, []);
  const deleteSection = React.useCallback((id: string) => {
    setCustomSections((prev) => prev.filter((s) => s.id !== id));
    setPlaced((prev) => prev.filter((m) => m.sectionId !== id));
    setOpenSections((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const [openKindsByCell, setOpenKindsByCell] = React.useState<
    Set<ModuleKind>[][]
  >(() => {
    const grid: Set<ModuleKind>[][] = Array.from({ length: GRID_MAX }, () =>
      Array.from({ length: GRID_MAX }, () => new Set<ModuleKind>())
    );
    for (const kind of INITIAL_OPEN_KINDS) {
      if (
        initialPlacedModuleIds.some((id) => modulesById[id]?.kind === kind)
      ) {
        grid[0][0].add(kind);
      }
    }
    return grid;
  });
  const openKindsAt = React.useCallback(
    (row: LaneIndex, col: LaneIndex): Set<ModuleKind> =>
      openKindsByCell[row]?.[col] ?? new Set<ModuleKind>(),
    [openKindsByCell]
  );
  const setKindOpen = React.useCallback(
    (
      kind: ModuleKind,
      open: boolean,
      lane: LaneIndex = 0,
      row: LaneIndex = 0
    ) =>
      setOpenKindsByCell((prev) => {
        const has = prev[row]?.[lane]?.has(kind) ?? false;
        if (open && has) return prev;
        if (!open && !has) return prev;
        const next = prev.map((r) => r.map((s) => new Set(s)));
        if (open) next[row][lane].add(kind);
        else next[row][lane].delete(kind);
        return next;
      }),
    []
  );
  const prevLayoutKeyRef = React.useRef(layoutKey);
  const twoColumnSeededRef = React.useRef(false);
  const gridSeededRef = React.useRef(false);
  React.useEffect(() => {
    const prev = prevLayoutKeyRef.current;
    prevLayoutKeyRef.current = layoutKey;
    if (prev === layoutKey) return;
    if (layoutKey === "sectioned") {
      const firstKind = kindOrder.find((k) =>
        placed.some(
          (m) => m.kind === k && (m.lane ?? 0) === 0 && !m.sectionId
        )
      );
      if (firstKind) setKindOpen(firstKind, true, 0, 0);
      return;
    }
    if (layoutKey === "two-column" && !twoColumnSeededRef.current) {
      twoColumnSeededRef.current = true;
      setPlaced((prev) =>
        prev.map((m) =>
          m.kind === "input" && !m.sectionId ? { ...m, lane: 1 } : m
        )
      );
      setKindOpen("input", true, 1, 0);
      setKindOpen("navigation", true, 0, 0);
    }
    if (layoutKey === "grid" && !gridSeededRef.current) {
      gridSeededRef.current = true;
      const seed: { row: LaneIndex; lane: LaneIndex; count: number }[] = [
        { row: 0, lane: 0, count: 3 },
        { row: 1, lane: 0, count: 2 },
        { row: 0, lane: 1, count: 1 },
      ];
      setPlaced((prev) => {
        const remaining = prev
          .filter((m) => !m.sectionId)
          .map((m) => m.key);
        const assignments = new Map<string, { row: LaneIndex; lane: LaneIndex }>();
        for (const slot of seed) {
          for (let i = 0; i < slot.count; i++) {
            const key = remaining.shift();
            if (!key) break;
            assignments.set(key, { row: slot.row, lane: slot.lane });
          }
        }
        const placedKeys = new Set(assignments.keys());
        return prev
          .filter((m) => m.sectionId || placedKeys.has(m.key))
          .map((m) => {
            const a = assignments.get(m.key);
            return a ? { ...m, row: a.row, lane: a.lane } : m;
          });
      });
    }
  }, [layoutKey, kindOrder, placed, setKindOpen]);

  React.useEffect(() => {
    if (!isGrid) return;
    const maxRow = (gridRows - 1) as LaneIndex;
    const maxCol = (gridCols - 1) as LaneIndex;
    setPlaced((prev) => {
      let changed = false;
      const next = prev.map((m) => {
        const r = (m.row ?? 0) as LaneIndex;
        const c = (m.lane ?? 0) as LaneIndex;
        const nr = clampLane(Math.min(r, maxRow));
        const nc = clampLane(Math.min(c, maxCol));
        if (nr === r && nc === c) return m;
        changed = true;
        return { ...m, row: nr, lane: nc };
      });
      return changed ? next : prev;
    });
    setCustomSections((prev) => {
      let changed = false;
      const next = prev.map((s) => {
        const r = (s.row ?? 0) as LaneIndex;
        const c = s.lane;
        const nr = clampLane(Math.min(r, maxRow));
        const nc = clampLane(Math.min(c, maxCol));
        if (nr === r && nc === c) return s;
        changed = true;
        return { ...s, row: nr, lane: nc };
      });
      return changed ? next : prev;
    });
  }, [isGrid, gridRows, gridCols]);
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const [paletteWidth, setPaletteWidth] = React.useState(300);
  const [panelWidth, setPanelWidth] = React.useState(300);
  const [resizing, setResizing] = React.useState<"palette" | "panel" | null>(
    null
  );

  const onResizerDown =
    (side: "palette" | "panel") => (e: React.MouseEvent) => {
      e.preventDefault();
      setResizing(side);
      const startX = e.clientX;
      const startWidth = side === "palette" ? paletteWidth : panelWidth;
      const onMove = (m: MouseEvent) => {
        const delta = m.clientX - startX;
        if (side === "palette") {
          setPaletteWidth(
            Math.min(PALETTE_MAX, Math.max(PALETTE_MIN, startWidth + delta))
          );
        } else {
          setPanelWidth(
            Math.min(PANEL_MAX, Math.max(PANEL_MIN, startWidth - delta))
          );
        }
      };
      const onUp = () => {
        setResizing(null);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    };

  const groupsForCell = React.useCallback(
    (lane: LaneIndex | null, row: LaneIndex | null = null): CanvasGroup[] =>
      kindOrder
        .map((kind) => ({
          kind,
          items: placed.filter(
            (m) =>
              m.kind === kind &&
              !m.sectionId &&
              (lane == null ? true : (m.lane ?? 0) === lane) &&
              (row == null ? true : (m.row ?? 0) === row)
          ),
        }))
        .filter((g) => g.items.length > 0),
    [placed, kindOrder]
  );

  const groups = React.useMemo<CanvasGroup[]>(
    () => groupsForCell(null, null),
    [groupsForCell]
  );
  const laneGroups = React.useMemo<CanvasGroup[][]>(
    () => [
      groupsForCell(0, 0),
      groupsForCell(1, 0),
      groupsForCell(2, 0),
      groupsForCell(3, 0),
    ],
    [groupsForCell]
  );

  const customSectionsForCell = React.useCallback(
    (lane: LaneIndex | null, row: LaneIndex | null = null): CustomSection[] =>
      customSections
        .filter(
          (s) =>
            (lane == null ? s.lane === 0 : s.lane === lane) &&
            (row == null ? (s.row ?? 0) === 0 : (s.row ?? 0) === row)
        )
        .map((s) => ({
          id: s.id,
          title: s.title,
          items: placed.filter(
            (m) =>
              m.sectionId === s.id &&
              (lane == null ? true : (m.lane ?? 0) === lane) &&
              (row == null ? true : (m.row ?? 0) === row)
          ),
          open: openSections.has(s.id),
          onOpenChange: (o: boolean) => setSectionOpen(s.id, o),
          onRename: (t: string) => renameSection(s.id, t),
          onDelete: () => deleteSection(s.id),
        })),
    [
      customSections,
      placed,
      openSections,
      setSectionOpen,
      renameSection,
      deleteSection,
    ]
  );

  const visiblePalette = React.useMemo(() => {
    const placedIds = new Set(placed.map((m) => m.id));
    return paletteOrder.filter((m) => !placedIds.has(m.id));
  }, [paletteOrder, placed]);

  const [kindLabelOverrides, setKindLabelOverrides] = React.useState<
    Partial<Record<ModuleKind, string>>
  >({});
  const renameKindTab = React.useCallback(
    (kind: ModuleKind, title: string) =>
      setKindLabelOverrides((prev) => ({ ...prev, [kind]: title })),
    []
  );
  const deleteKindTab = React.useCallback(
    (kind: ModuleKind) =>
      setPlaced((prev) =>
        prev.filter((m) => !(m.kind === kind && !m.sectionId))
      ),
    []
  );

  const outlineTabs = React.useMemo<OutlineTab[]>(() => {
    const kindTabs: OutlineTab[] = kindOrder
      .map((kind) => ({
        type: "kind" as const,
        kind,
        label: kindLabelOverrides[kind] ?? kindTabLabel[kind],
        items: placed.filter(
          (m) => m.kind === kind && !m.sectionId && (m.lane ?? 0) === 0
        ),
        onRename: (t: string) => renameKindTab(kind, t),
        onDelete: () => deleteKindTab(kind),
      }))
      .filter((t) => t.items.length > 0);
    const sectionTabs: OutlineTab[] = customSections
      .filter((s) => s.lane === 0)
      .map((s) => ({
        type: "section" as const,
        sectionId: s.id,
        label: s.title,
        items: placed.filter((m) => m.sectionId === s.id),
        onRename: (t: string) => renameSection(s.id, t),
        onDelete: () => deleteSection(s.id),
      }));
    return [...kindTabs, ...sectionTabs];
  }, [
    kindOrder,
    placed,
    customSections,
    kindLabelOverrides,
    renameKindTab,
    deleteKindTab,
    renameSection,
    deleteSection,
  ]);

  const [outlineActiveKey, setOutlineActiveKey] = React.useState<string | null>(
    null
  );
  React.useEffect(() => {
    if (!isOutline) return;
    if (outlineTabs.length === 0) {
      if (outlineActiveKey !== null) setOutlineActiveKey(null);
      return;
    }
    const exists = outlineTabs.some(
      (t) =>
        outlineActiveKey ===
        (t.type === "kind" ? `kind-${t.kind}` : `sec-${t.sectionId}`)
    );
    if (!exists) {
      const first = outlineTabs[0];
      setOutlineActiveKey(
        first.type === "kind" ? `kind-${first.kind}` : `sec-${first.sectionId}`
      );
    }
  }, [isOutline, outlineTabs, outlineActiveKey]);

  const addOutlineSection = React.useCallback((name?: string) => {
    sectionCounterRef.current += 1;
    const id = `sec-${sectionCounterRef.current}`;
    const title = name?.trim() || `Section ${sectionCounterRef.current}`;
    setCustomSections((prev) => [...prev, { id, lane: 0, title }]);
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setOutlineActiveKey(`sec-${id}`);
  }, []);

  const selected = React.useMemo(
    () => placed.find((m) => m.key === selectedKey) ?? null,
    [placed, selectedKey]
  );

  const selectModule = (key: string) => {
    setSelectedKey(key);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setSelectedKey(null);
  };

  const deselect = () => setSelectedKey(null);

  const removeAt = (key: string) => {
    setPlaced((prev) => prev.filter((m) => m.key !== key));
    if (selectedKey === key) setSelectedKey(null);
  };

  const placeModule = (
    module: ModuleDef,
    options?: { select?: boolean; lane?: LaneIndex; row?: LaneIndex }
  ) => {
    const select = options?.select ?? true;
    const lane: LaneIndex = options?.lane ?? 0;
    const row: LaneIndex = options?.row ?? 0;
    const newItem: CanvasItem = {
      ...module,
      key: nextKey(module.id),
      lane,
      row,
    };
    setPlaced((prev) => [...prev, newItem]);
    setKindOpen(module.kind, true, lane, row);
    if (select) {
      setSelectedKey(newItem.key);
      setPanelOpen(true);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  const onDragStart = (e: DragStartEvent) => {
    const data = e.active.data.current as DragState | undefined;
    if (data) setDrag(data);
  };

  const onDragOver = React.useCallback(
    (e: DragOverEvent) => {
      const { active, over } = e;
      if (!over) return;
      const data = active.data.current as DragState | undefined;
      const overData = over.data.current as
        | DragState
        | { source: "canvas-root"; lane?: LaneIndex; row?: LaneIndex }
        | { source: "custom-section"; sectionId: string }
        | undefined;
      if (!data) return;

      const inferCell = (): { lane: LaneIndex; row: LaneIndex } | null => {
        const rooted = parseCanvasRoot(over.id);
        if (rooted) return { lane: rooted.col, row: rooted.row };
        if (overData?.source === "canvas") {
          return {
            lane: (overData.item.lane ?? 0) as LaneIndex,
            row: (overData.item.row ?? 0) as LaneIndex,
          };
        }
        if (overData?.source === "canvas-group") {
          const it = overData.group.items[0];
          return {
            lane: (it?.lane ?? 0) as LaneIndex,
            row: (it?.row ?? 0) as LaneIndex,
          };
        }
        if (overData?.source === "canvas-root" && overData.lane != null) {
          return {
            lane: overData.lane,
            row: (overData.row ?? 0) as LaneIndex,
          };
        }
        return null;
      };

      if (data.source === "palette" || data.source === "canvas") {
        if (overData?.source === "custom-section") {
          setSectionOpen(overData.sectionId, true);
          return;
        }
        if (overData?.source === "canvas") {
          if (overData.item.sectionId) {
            setSectionOpen(overData.item.sectionId, true);
          } else {
            setKindOpen(
              overData.item.kind,
              true,
              (overData.item.lane ?? 0) as LaneIndex,
              (overData.item.row ?? 0) as LaneIndex
            );
          }
          return;
        }
        if (overData?.source === "canvas-group") {
          const it = overData.group.items[0];
          const groupLane: LaneIndex = (it?.lane ?? 0) as LaneIndex;
          const groupRow: LaneIndex = (it?.row ?? 0) as LaneIndex;
          setKindOpen(overData.group.kind, true, groupLane, groupRow);
        }
        return;
      }

      if (data.source === "canvas-group") {
        const sourceLane: LaneIndex = data.lane ?? 0;
        const sourceRow: LaneIndex = data.row ?? 0;
        const cell = inferCell();
        if (!cell || (cell.lane === sourceLane && cell.row === sourceRow))
          return;
        setKindOpen(data.group.kind, true, cell.lane, cell.row);
      }
    },
    [setKindOpen, setSectionOpen]
  );

  const onDragEnd = (e: DragEndEvent) => {
    setDrag(null);
    const { active, over } = e;
    if (!over) return;
    const data = active.data.current as DragState | undefined;
    const overData = over.data.current as
      | DragState
      | { source: "canvas-root"; lane?: LaneIndex; row?: LaneIndex }
      | { source: "custom-section"; sectionId: string }
      | { source: "outline-tab"; kind?: ModuleKind; sectionId?: string }
      | { source: "outline-body"; kind?: ModuleKind; sectionId?: string }
      | undefined;
    if (!data) return;

    const outlineTarget: { kind?: ModuleKind; sectionId?: string } | null =
      overData?.source === "outline-tab" || overData?.source === "outline-body"
        ? { kind: overData.kind, sectionId: overData.sectionId }
        : null;

    const targetSectionId: string | null = (() => {
      if (overData?.source === "custom-section") return overData.sectionId;
      if (overData?.source === "canvas") return overData.item.sectionId ?? null;
      if (outlineTarget?.sectionId) return outlineTarget.sectionId;
      return null;
    })();

    const targetCell: { lane?: LaneIndex; row?: LaneIndex } = (() => {
      if (!isMultiCell) return {};
      const rooted = parseCanvasRoot(over.id);
      if (rooted) return { lane: rooted.col, row: rooted.row };
      if (overData?.source === "canvas") {
        return {
          lane: (overData.item.lane ?? 0) as LaneIndex,
          row: (overData.item.row ?? 0) as LaneIndex,
        };
      }
      if (overData?.source === "canvas-group") {
        const it = overData.group.items[0];
        return {
          lane: (it?.lane ?? 0) as LaneIndex,
          row: (it?.row ?? 0) as LaneIndex,
        };
      }
      if (overData?.source === "canvas-root" && overData.lane != null) {
        return {
          lane: overData.lane,
          row: (overData.row ?? 0) as LaneIndex,
        };
      }
      if (overData?.source === "custom-section") {
        const section = customSections.find(
          (s) => s.id === overData.sectionId
        );
        if (section) {
          return {
            lane: section.lane,
            row: (section.row ?? 0) as LaneIndex,
          };
        }
      }
      return {};
    })();
    const targetLane = targetCell.lane;
    const targetRow = targetCell.row;

    if (data.source === "canvas-group") {
      const sourceLane: LaneIndex = data.lane ?? 0;
      const sourceRow: LaneIndex = data.row ?? 0;
      if (
        isMultiCell &&
        targetLane != null &&
        targetRow != null &&
        (targetLane !== sourceLane || targetRow !== sourceRow)
      ) {
        const movingKind = data.group.kind;
        setPlaced((prev) =>
          prev.map((m) =>
            m.kind === movingKind &&
            (m.lane ?? 0) === sourceLane &&
            (m.row ?? 0) === sourceRow
              ? { ...m, lane: targetLane, row: targetRow }
              : m
          )
        );
        return;
      }
      const targetKind: ModuleKind | null =
        overData?.source === "canvas-group"
          ? overData.group.kind
          : overData?.source === "canvas"
            ? overData.item.kind
            : null;
      if (!targetKind || targetKind === data.group.kind) return;
      setKindOrder((prev) => {
        const oldIndex = prev.indexOf(data.group.kind);
        const newIndex = prev.indexOf(targetKind);
        if (oldIndex < 0 || newIndex < 0) return prev;
        return arrayMove(prev, oldIndex, newIndex);
      });
      return;
    }

    if (data.source === "palette") {
      if (outlineTarget && outlineTarget.kind && !outlineTarget.sectionId) {
        const newItem: CanvasItem = {
          ...data.module,
          kind: outlineTarget.kind,
          key: nextKey(data.module.id),
          lane: 0,
        };
        setPlaced((prev) => [...prev, newItem]);
        setSelectedKey(newItem.key);
        setPanelOpen(true);
        setOutlineActiveKey(`kind-${outlineTarget.kind}`);
        return;
      }
      if (outlineTarget && outlineTarget.sectionId) {
        const newItem: CanvasItem = {
          ...data.module,
          key: nextKey(data.module.id),
          lane: 0,
          sectionId: outlineTarget.sectionId,
        };
        setPlaced((prev) => [...prev, newItem]);
        setSectionOpen(outlineTarget.sectionId, true);
        setSelectedKey(newItem.key);
        setPanelOpen(true);
        setOutlineActiveKey(`sec-${outlineTarget.sectionId}`);
        return;
      }
      if (targetSectionId) {
        const newItem: CanvasItem = {
          ...data.module,
          key: nextKey(data.module.id),
          lane: targetLane ?? 0,
          row: targetRow ?? 0,
          sectionId: targetSectionId,
        };
        setPlaced((prev) => {
          if (overData?.source === "canvas") {
            const idx = prev.findIndex((m) => m.key === over.id);
            if (idx >= 0) {
              const next = [...prev];
              next.splice(idx, 0, newItem);
              return next;
            }
          }
          return [...prev, newItem];
        });
        setSectionOpen(targetSectionId, true);
        setSelectedKey(newItem.key);
        setPanelOpen(true);
        return;
      }

      const isCanvasRoot =
        typeof over.id === "string" && over.id.startsWith("canvas-root");
      const droppedOnCanvas =
        isCanvasRoot ||
        overData?.source === "canvas" ||
        overData?.source === "canvas-group";
      if (droppedOnCanvas) {
        const targetKind: ModuleKind =
          overData?.source === "canvas"
            ? overData.item.kind
            : overData?.source === "canvas-group"
              ? overData.group.kind
              : data.module.kind;
        const newItem: CanvasItem = {
          ...data.module,
          kind: targetKind,
          key: nextKey(data.module.id),
          lane: targetLane ?? 0,
          row: targetRow ?? 0,
        };
        setPlaced((prev) => {
          if (overData?.source === "canvas") {
            const idx = prev.findIndex((m) => m.key === over.id);
            if (idx >= 0) {
              const next = [...prev];
              next.splice(idx, 0, newItem);
              return next;
            }
          }
          return [...prev, newItem];
        });
        setKindOpen(targetKind, true, targetLane ?? 0, targetRow ?? 0);
        setSelectedKey(newItem.key);
        setPanelOpen(true);
        return;
      }

      if (overData?.source === "palette") {
        if (overData.module.kind !== data.module.kind) return;
        const oldIndex = paletteOrder.findIndex(
          (m) => m.id === data.module.id
        );
        const newIndex = paletteOrder.findIndex(
          (m) => m.id === overData.module.id
        );
        if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) {
          setPaletteOrder((prev) => arrayMove(prev, oldIndex, newIndex));
        }
      }
      return;
    }

    if (data.source === "canvas") {
      const sourceKey = active.id as string;
      const sourceLane: LaneIndex = data.item.lane ?? 0;
      const sourceRow: LaneIndex = data.item.row ?? 0;
      const sourceSectionId = data.item.sectionId;

      if (outlineTarget) {
        if (outlineTarget.kind && !outlineTarget.sectionId) {
          if (
            data.item.kind === outlineTarget.kind &&
            sourceSectionId == null
          )
            return;
          setPlaced((prev) =>
            prev.map((m) =>
              m.key === sourceKey
                ? {
                    ...m,
                    kind: outlineTarget.kind!,
                    sectionId: undefined,
                    lane: 0,
                  }
                : m
            )
          );
          setOutlineActiveKey(`kind-${outlineTarget.kind}`);
          return;
        }
        if (outlineTarget.sectionId) {
          if (sourceSectionId === outlineTarget.sectionId) return;
          setPlaced((prev) =>
            prev.map((m) =>
              m.key === sourceKey
                ? {
                    ...m,
                    sectionId: outlineTarget.sectionId,
                    lane: 0,
                  }
                : m
            )
          );
          setSectionOpen(outlineTarget.sectionId, true);
          setOutlineActiveKey(`sec-${outlineTarget.sectionId}`);
          return;
        }
      }

      if (overData?.source === "custom-section") {
        if (sourceSectionId === targetSectionId) return;
        setPlaced((prev) =>
          prev.map((m) =>
            m.key === sourceKey
              ? {
                  ...m,
                  sectionId: targetSectionId ?? undefined,
                  lane: targetLane ?? m.lane ?? 0,
                  row: targetRow ?? m.row ?? 0,
                }
              : m
          )
        );
        if (targetSectionId) setSectionOpen(targetSectionId, true);
        return;
      }

      if (
        isMultiCell &&
        targetLane != null &&
        targetRow != null &&
        (targetLane !== sourceLane || targetRow !== sourceRow) &&
        parseCanvasRoot(over.id)
      ) {
        setPlaced((prev) =>
          prev.map((m) =>
            m.key === sourceKey
              ? { ...m, lane: targetLane, row: targetRow }
              : m
          )
        );
        return;
      }

      if (overData?.source === "canvas") {
        const targetKey = over.id as string;
        if (sourceKey === targetKey) return;
        const targetKind = overData.item.kind;
        const targetItemLane: LaneIndex = (overData.item.lane ?? 0) as LaneIndex;
        const targetItemRow: LaneIndex = (overData.item.row ?? 0) as LaneIndex;
        const targetItemSectionId = overData.item.sectionId;
        const laneChanged =
          isMultiCell &&
          (targetItemLane !== sourceLane || targetItemRow !== sourceRow);
        const sectionChanged = sourceSectionId !== targetItemSectionId;
        if (
          data.item.kind === targetKind &&
          !laneChanged &&
          !sectionChanged
        ) {
          const oldIndex = placed.findIndex((m) => m.key === sourceKey);
          const newIndex = placed.findIndex((m) => m.key === targetKey);
          if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) {
            setPlaced((prev) => arrayMove(prev, oldIndex, newIndex));
          }
          return;
        }
        setPlaced((prev) => {
          const sourceIdx = prev.findIndex((m) => m.key === sourceKey);
          if (sourceIdx < 0) return prev;
          const next = [...prev];
          const [moved] = next.splice(sourceIdx, 1);
          const updated: CanvasItem = {
            ...moved,
            kind: targetKind,
            lane: targetItemLane,
            row: targetItemRow,
            sectionId: targetItemSectionId,
          };
          const targetIdx = next.findIndex((m) => m.key === targetKey);
          if (targetIdx < 0) return prev;
          next.splice(targetIdx, 0, updated);
          return next;
        });
        if (targetItemSectionId) {
          setSectionOpen(targetItemSectionId, true);
        } else {
          setKindOpen(targetKind, true, targetItemLane, targetItemRow);
        }
        return;
      }

      if (overData?.source === "canvas-group") {
        const targetKind = overData.group.kind;
        const groupLane: LaneIndex = (overData.group.items[0]?.lane ??
          0) as LaneIndex;
        const groupRow: LaneIndex = (overData.group.items[0]?.row ??
          0) as LaneIndex;
        const laneChanged =
          isMultiCell &&
          (groupLane !== sourceLane || groupRow !== sourceRow);
        const leavingSection = sourceSectionId != null;
        if (
          data.item.kind === targetKind &&
          !laneChanged &&
          !leavingSection
        )
          return;
        setPlaced((prev) =>
          prev.map((m) =>
            m.key === sourceKey
              ? {
                  ...m,
                  kind: targetKind,
                  lane: groupLane,
                  row: groupRow,
                  sectionId: undefined,
                }
              : m
          )
        );
        setKindOpen(targetKind, true, groupLane, groupRow);
      }
    }
  };

  return (
    <DndContext
      id="editor-shell-dnd"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      <EditorTopBar mode={mode} onModeChange={setMode} />
      <div
        className="flex flex-1 overflow-hidden"
        style={
          resizing ? { cursor: "col-resize", userSelect: "none" } : undefined
        }
      >
        <ModulePalette
          modules={visiblePalette}
          width={paletteWidth}
          onAdd={placeModule}
          flat={isSingleColumn}
        />
        <Resizer
          onMouseDown={onResizerDown("palette")}
          active={resizing === "palette"}
        />
        {isGrid ? (
          <div className="flex flex-1 flex-col overflow-hidden bg-muted">
            <div className="flex h-11 shrink-0 items-center gap-3 border-b bg-background px-4">
              <span className="inline-flex h-7 items-center text-[11px] font-medium leading-none tracking-wider uppercase text-muted-foreground">
                Grid
              </span>
              <GridSizePicker
                rows={gridRows}
                cols={gridCols}
                onChange={(r, c) => {
                  setGridRows(r);
                  setGridCols(c);
                }}
              />
            </div>
            <div
              className="grid flex-1 overflow-auto"
              style={{
                gridTemplateColumns: `repeat(${gridCols}, minmax(280px, 1fr))`,
                gridTemplateRows: `repeat(${gridRows}, minmax(220px, 1fr))`,
              }}
            >
              {Array.from({ length: gridRows * gridCols }, (_, i) => {
                const r = Math.floor(i / gridCols) as LaneIndex;
                const c = (i % gridCols) as LaneIndex;
                const cellItems = placed.filter(
                  (m) =>
                    !m.sectionId &&
                    (m.row ?? 0) === r &&
                    (m.lane ?? 0) === c
                );
                return (
                  <div
                    key={`r${r}c${c}`}
                    className={cn(
                      "flex min-h-0 min-w-0 flex-col overflow-hidden",
                      c < gridCols - 1 && "border-r",
                      r < gridRows - 1 && "border-b"
                    )}
                  >
                    <EditorCanvas
                      groups={[]}
                      selectedKey={selectedKey}
                      onSelect={selectModule}
                      onRemove={removeAt}
                      onDeselect={deselect}
                      openKinds={openKindsAt(r, c)}
                      onOpenChange={(k, o) => setKindOpen(k, o, c, r)}
                      lane={{
                        index: c,
                        row: r,
                        title: laneTitles[r]?.[c] ?? "",
                        onTitleChange: (t) => setLaneTitle(c, t, r),
                        fallback: `Cell ${r + 1},${c + 1}`,
                      }}
                      flat
                      flatItems={cellItems}
                      compactEmpty
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ) : isMultiColumn ? (
          <div className="flex flex-1 overflow-hidden">
            {Array.from({ length: laneCount }, (_, i) => i as LaneIndex).map(
              (laneIdx, i) => (
                <React.Fragment key={laneIdx}>
                  {i > 0 ? <div className="w-px shrink-0 bg-border" /> : null}
                  <EditorCanvas
                    groups={laneGroups[laneIdx]}
                    selectedKey={selectedKey}
                    onSelect={selectModule}
                    onRemove={removeAt}
                    onDeselect={deselect}
                    openKinds={openKindsAt(0, laneIdx)}
                    onOpenChange={(k, o) => setKindOpen(k, o, laneIdx)}
                    lane={{
                      index: laneIdx,
                      title: laneTitles[0]?.[laneIdx] ?? "",
                      onTitleChange: (t) => setLaneTitle(laneIdx, t),
                    }}
                    customSections={customSectionsForCell(laneIdx, 0)}
                    onAddSection={() => addSection(laneIdx)}
                  />
                </React.Fragment>
              )
            )}
          </div>
        ) : isOutline ? (
          <OutlineCanvas
            tabs={outlineTabs}
            activeKey={outlineActiveKey}
            onActiveChange={setOutlineActiveKey}
            selectedKey={selectedKey}
            onSelect={selectModule}
            onRemove={removeAt}
            onDeselect={deselect}
            onAddSection={addOutlineSection}
          />
        ) : (
          <EditorCanvas
            groups={groups}
            selectedKey={selectedKey}
            onSelect={selectModule}
            onRemove={removeAt}
            onDeselect={deselect}
            openKinds={openKindsAt(0, 0)}
            onOpenChange={(k, o) => setKindOpen(k, o, 0)}
            flat={isSingleColumn}
            flatItems={isSingleColumn ? placed : undefined}
            customSections={
              isSingleColumn ? [] : customSectionsForCell(null, null)
            }
            onAddSection={isSingleColumn ? undefined : () => addSection(0)}
          />
        )}
        {panelOpen ? (
          <Resizer
            onMouseDown={onResizerDown("panel")}
            active={resizing === "panel"}
          />
        ) : null}
        <ConfigPanel
          module={selected}
          open={panelOpen}
          onClose={closePanel}
          width={panelWidth}
          dragging={resizing === "panel"}
        />
      </div>
      <DragOverlay>
        {drag?.source === "palette" ? (
          <PaletteCardPreview module={drag.module} />
        ) : drag?.source === "canvas" ? (
          <CanvasCardPreview module={drag.item} />
        ) : drag?.source === "canvas-group" ? (
          <CanvasGroupPreview group={drag.group} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Resizer({
  onMouseDown,
  active,
}: {
  onMouseDown: (e: React.MouseEvent) => void;
  active: boolean;
}) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      onMouseDown={onMouseDown}
      className="group relative -mx-[3px] w-1.5 shrink-0 cursor-col-resize bg-transparent"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors",
          active ? "bg-primary" : "bg-border group-hover:bg-primary/70"
        )}
      />
    </div>
  );
}
