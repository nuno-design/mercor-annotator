"use client";

import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import * as React from "react";

import { cn } from "@/lib/utils";

import { ConfigPanel } from "./config-panel";
import {
  type CanvasGroup,
  CanvasCardPreview,
  CanvasGroupPreview,
  EditorCanvas,
  type CanvasItem,
} from "./editor-canvas";
import { EditorTopBar } from "./editor-top-bar";
import {
  initialPlacedModuleIds,
  modulesById,
  paletteModules,
  type ModuleDef,
  type ModuleKind,
} from "./modules";
import { ModulePalette, PaletteCardPreview } from "./module-palette";

let keyCounter = 0;
const nextKey = (id: string) => `${id}-k${++keyCounter}`;

type DragState =
  | { source: "palette"; module: ModuleDef }
  | { source: "canvas"; item: CanvasItem }
  | { source: "canvas-group"; group: CanvasGroup };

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

export function EditorShell() {
  const [mode, setMode] = React.useState<"edit" | "preview">("edit");
  const [placed, setPlaced] = React.useState<CanvasItem[]>(() =>
    initialPlacedModuleIds
      .map((id) => modulesById[id])
      .filter((m): m is ModuleDef => Boolean(m))
      .map((m) => ({ ...m, key: nextKey(m.id) }))
  );
  const [kindOrder, setKindOrder] =
    React.useState<ModuleKind[]>(INITIAL_KIND_ORDER);
  const [paletteOrder, setPaletteOrder] =
    React.useState<ModuleDef[]>(paletteModules);
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);
  const [panelOpen, setPanelOpen] = React.useState(true);
  const [openKinds, setOpenKinds] = React.useState<Set<ModuleKind>>(() => {
    const kinds = new Set<ModuleKind>();
    for (const kind of INITIAL_OPEN_KINDS) {
      if (
        initialPlacedModuleIds.some((id) => modulesById[id]?.kind === kind)
      ) {
        kinds.add(kind);
      }
    }
    return kinds;
  });
  const setKindOpen = React.useCallback(
    (kind: ModuleKind, open: boolean) =>
      setOpenKinds((prev) => {
        const next = new Set(prev);
        if (open) next.add(kind);
        else next.delete(kind);
        return next;
      }),
    []
  );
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

  const groups = React.useMemo<CanvasGroup[]>(() => {
    return kindOrder
      .map((kind) => ({
        kind,
        items: placed.filter((m) => m.kind === kind),
      }))
      .filter((g) => g.items.length > 0);
  }, [placed, kindOrder]);

  const visiblePalette = React.useMemo(() => {
    const placedIds = new Set(placed.map((m) => m.id));
    return paletteOrder.filter((m) => !placedIds.has(m.id));
  }, [paletteOrder, placed]);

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

  const placeModule = (module: ModuleDef, options?: { select?: boolean }) => {
    const select = options?.select ?? true;
    const newItem: CanvasItem = { ...module, key: nextKey(module.id) };
    setPlaced((prev) => [...prev, newItem]);
    setKindOpen(module.kind, true);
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

  const onDragEnd = (e: DragEndEvent) => {
    setDrag(null);
    const { active, over } = e;
    if (!over) return;
    const data = active.data.current as DragState | undefined;
    const overData = over.data.current as DragState | undefined;
    if (!data) return;

    if (data.source === "canvas-group") {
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
      const droppedOnCanvas =
        over.id === "canvas-root" ||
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
        setKindOpen(targetKind, true);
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

      if (overData?.source === "canvas") {
        const targetKey = over.id as string;
        if (sourceKey === targetKey) return;
        const targetKind = overData.item.kind;
        if (data.item.kind === targetKind) {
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
          const updated: CanvasItem = { ...moved, kind: targetKind };
          const targetIdx = next.findIndex((m) => m.key === targetKey);
          if (targetIdx < 0) return prev;
          next.splice(targetIdx, 0, updated);
          return next;
        });
        setKindOpen(targetKind, true);
        return;
      }

      if (overData?.source === "canvas-group") {
        const targetKind = overData.group.kind;
        if (data.item.kind === targetKind) return;
        setPlaced((prev) =>
          prev.map((m) =>
            m.key === sourceKey ? { ...m, kind: targetKind } : m
          )
        );
        setKindOpen(targetKind, true);
      }
    }
  };

  return (
    <DndContext
      id="editor-shell-dnd"
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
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
        />
        <Resizer
          onMouseDown={onResizerDown("palette")}
          active={resizing === "palette"}
        />
        <EditorCanvas
          groups={groups}
          selectedKey={selectedKey}
          onSelect={selectModule}
          onRemove={removeAt}
          onDeselect={deselect}
          openKinds={openKinds}
          onOpenChange={setKindOpen}
        />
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
