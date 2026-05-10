"use client";

import { useDndContext, useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  GripVertical,
  Info,
  LayoutTemplate,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { listItem, listStagger } from "@/app/_layouts/motion-variants";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { type ModuleDef, type ModuleKind } from "./modules";

export type LaneIndex = 0 | 1 | 2 | 3;

export type CanvasItem = ModuleDef & {
  key: string;
  lane?: LaneIndex;
  row?: LaneIndex;
  sectionId?: string;
};

export type CanvasGroup = { kind: ModuleKind; items: CanvasItem[] };

export type LaneConfig = {
  index: LaneIndex;
  row?: LaneIndex;
  title: string;
  onTitleChange: (title: string) => void;
  fallback?: string;
};

export type CustomSection = {
  id: string;
  title: string;
  items: CanvasItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRename: (title: string) => void;
  onDelete: () => void;
};

const groupLabels: Record<ModuleKind, string> = {
  display: "Setup",
  input: "Run",
  navigation: "Prompt",
  grading: "Grade",
};

export function EditorCanvas({
  groups,
  selectedKey,
  onSelect,
  onRemove,
  onDeselect,
  openKinds,
  onOpenChange,
  lane,
  flat = false,
  flatItems,
  customSections = [],
  onAddSection,
  compactEmpty = false,
}: {
  groups: CanvasGroup[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
  onDeselect: () => void;
  openKinds: Set<ModuleKind>;
  onOpenChange: (kind: ModuleKind, open: boolean) => void;
  lane?: LaneConfig;
  flat?: boolean;
  flatItems?: CanvasItem[];
  customSections?: CustomSection[];
  onAddSection?: () => void;
  compactEmpty?: boolean;
}) {
  const laneRow: LaneIndex = lane?.row ?? 0;
  const droppableId = lane
    ? `canvas-root-r${laneRow}-c${lane.index}`
    : "canvas-root";
  const { setNodeRef, isOver } = useDroppable({
    id: droppableId,
    data: lane
      ? { source: "canvas-root", lane: lane.index, row: laneRow }
      : { source: "canvas-root" },
  });

  const items = flatItems ?? [];

  return (
    <div
      ref={setNodeRef}
      onClick={onDeselect}
      className="flex flex-1 flex-col overflow-hidden bg-muted"
    >
      {lane ? (
        <LaneHeader
          title={lane.title}
          onTitleChange={lane.onTitleChange}
          fallback={lane.fallback ?? `Column ${lane.index + 1}`}
        />
      ) : null}
      <div className="relative flex flex-1 flex-col overflow-y-auto px-6 pt-4 pb-12">
        {flat ? (
          items.length === 0 && !onAddSection ? (
            compactEmpty ? <CompactEmpty isOver={isOver} /> : <EmptyCanvas />
          ) : (
            <SortableContext
              items={items.map((m) => m.key)}
              strategy={verticalListSortingStrategy}
            >
              <FlatItemList
                items={items}
                selectedKey={selectedKey}
                onSelect={onSelect}
                onRemove={onRemove}
              />
            </SortableContext>
          )
        ) : groups.length === 0 && !onAddSection ? (
          compactEmpty ? <CompactEmpty isOver={isOver} /> : <EmptyCanvas />
        ) : groups.length === 0 ? null : (
          <SortableContext
            items={groups.map((g) =>
              lane == null
                ? `canvas-group-${g.kind}`
                : `canvas-group-${g.kind}-r${laneRow}c${lane.index}`
            )}
            strategy={verticalListSortingStrategy}
          >
            <div className="mx-auto flex w-full max-w-[760px] flex-col">
              <AnimatePresence>
                {groups.map((group, i) => (
                  <motion.div
                    key={group.kind}
                    initial={{ opacity: 0, y: 1.5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      y: -2,
                      transition: { duration: 0.18 },
                    }}
                    transition={{
                      duration: 0.32,
                      delay: i * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={
                      i > 0 ? "mt-3 border-t border-border pt-3" : undefined
                    }
                  >
                    <SortableCanvasGroup
                      group={group}
                      selectedKey={selectedKey}
                      onSelect={onSelect}
                      onRemove={onRemove}
                      open={openKinds.has(group.kind)}
                      onOpenChange={(o) => onOpenChange(group.kind, o)}
                      laneIndex={lane?.index}
                      laneRow={lane ? laneRow : undefined}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </SortableContext>
        )}
        {(customSections.length > 0 || onAddSection) && (
          <div className="mx-auto flex w-full max-w-[760px] flex-col">
            {customSections.map((s, i) => {
              const showDivider =
                i > 0 || groups.length > 0 || items.length > 0;
              return (
                <CustomSectionBlock
                  key={s.id}
                  section={s}
                  selectedKey={selectedKey}
                  onSelect={onSelect}
                  onRemove={onRemove}
                  showDivider={showDivider}
                />
              );
            })}
            {onAddSection ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddSection();
                }}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-transparent px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-background hover:text-foreground focus-visible:border-primary focus-visible:outline-none"
              >
                <Plus className="size-3.5" />
                Add section
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

function CustomSectionBlock({
  section,
  selectedKey,
  onSelect,
  onRemove,
  showDivider,
}: {
  section: CustomSection;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
  showDivider: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `custom-section-${section.id}`,
    data: { source: "custom-section", sectionId: section.id },
  });
  const { active, over } = useDndContext();
  const activeData = active?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | undefined;
  const overData = over?.data.current as
    | { source: "palette" }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group"; group: CanvasGroup }
    | { source: "custom-section"; sectionId: string }
    | undefined;
  const dragActive =
    activeData?.source === "palette" || activeData?.source === "canvas";
  const dropIndicatorIdx = (() => {
    if (!over || !activeData) return -1;
    if (activeData.source !== "palette" && activeData.source !== "canvas") {
      return -1;
    }
    if (overData?.source === "canvas") {
      if (overData.item.sectionId !== section.id) return -1;
      if (
        activeData.source === "canvas" &&
        activeData.item.key === over.id
      ) {
        return -1;
      }
      return section.items.findIndex((m) => m.key === over.id);
    }
    if (
      overData?.source === "custom-section" &&
      overData.sectionId === section.id
    ) {
      return section.items.length;
    }
    return -1;
  })();

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "px-0.5",
        showDivider && "mt-3 border-t border-border pt-3"
      )}
    >
      <CustomSectionHeader
        section={section}
        count={section.items.length}
      />
      <AnimatePresence initial={false}>
        {section.open ? (
          <BodyContainer>
            {section.items.length === 0 ? (
              <div
                className={cn(
                  "mt-2.5 mb-2 flex items-center justify-center rounded-lg border border-dashed border-border px-3 py-4 text-[11px] leading-snug transition-colors",
                  dragActive && isOver
                    ? "border-primary bg-primary/5 text-primary"
                    : "text-muted-foreground/70"
                )}
              >
                {dragActive ? "Drop to add" : "Drag modules here"}
              </div>
            ) : (
              <SortableContext
                items={section.items.map((m) => m.key)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-1.5 pt-2.5 pb-2">
                  <AnimatePresence mode="popLayout">
                    {section.items.flatMap((m, idx) => {
                      const nodes: React.ReactNode[] = [];
                      if (idx === dropIndicatorIdx) {
                        nodes.push(
                          <motion.div
                            key={`drop-line-section-${section.id}`}
                            layout
                            aria-hidden
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.12 }}
                            className="-my-[3.75px] h-[1.5px] rounded-full bg-primary"
                          />
                        );
                      }
                      nodes.push(
                        <motion.div
                          key={m.key}
                          layout={active ? false : "position"}
                          layoutDependency={section.items.length}
                          initial={{ opacity: 0, y: 1.5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            layout: {
                              type: "spring",
                              stiffness: 520,
                              damping: 44,
                            },
                            opacity: {
                              duration: 0.32,
                              delay: idx * 0.025,
                              ease: [0.22, 1, 0.36, 1],
                            },
                            y: {
                              duration: 0.32,
                              delay: idx * 0.025,
                              ease: [0.22, 1, 0.36, 1],
                            },
                          }}
                        >
                          <SortableCanvasCard
                            item={m}
                            selected={selectedKey === m.key}
                            onSelect={() => onSelect(m.key)}
                            onRemove={() => onRemove(m.key)}
                          />
                        </motion.div>
                      );
                      return nodes;
                    })}
                    {dropIndicatorIdx === section.items.length ? (
                      <motion.div
                        key={`drop-line-section-${section.id}-end`}
                        layout
                        aria-hidden
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.12 }}
                        className="-my-[3.75px] h-[1.5px] rounded-full bg-primary"
                      />
                    ) : null}
                  </AnimatePresence>
                </div>
              </SortableContext>
            )}
          </BodyContainer>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function CustomSectionHeader({
  section,
  count,
}: {
  section: CustomSection;
  count: number;
}) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(section.title);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(section.title);
  }, [section.title]);

  React.useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (!next) {
      setDraft(section.title);
      return;
    }
    if (next !== section.title) section.onRename(next);
  };

  const cancel = () => {
    setDraft(section.title);
    setEditing(false);
  };

  return (
    <div
      role="button"
      aria-expanded={section.open}
      tabIndex={editing ? -1 : 0}
      onClick={(e) => {
        if (editing) return;
        e.stopPropagation();
        section.onOpenChange(!section.open);
      }}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          section.onOpenChange(!section.open);
        }
      }}
      className="group flex cursor-pointer items-center gap-1.5 px-0.5 py-0.5 focus-visible:outline-none"
    >
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              e.preventDefault();
              (e.currentTarget as HTMLInputElement).blur();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          className="h-5 flex-1 rounded-sm bg-background px-1.5 text-[11px] font-medium tracking-wider uppercase text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      ) : (
        <>
          <span className="group/label flex items-center gap-1.5">
            <h5
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground"
            >
              {section.title}
            </h5>
            <button
              type="button"
              aria-label={`Rename ${section.title}`}
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-background hover:text-foreground group-hover/label:opacity-100 focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none"
            >
              <Pencil className="size-3" />
            </button>
          </span>
          <button
            type="button"
            aria-label={`Delete ${section.title}`}
            onClick={(e) => {
              e.stopPropagation();
              section.onDelete();
            }}
            className="ml-auto flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-background hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
          >
            <Trash2 className="size-3.5" />
          </button>
          <Badge
            variant="outline"
            className="h-5 min-w-5 overflow-hidden bg-background px-2 text-[10px] text-muted-foreground tabular-nums"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                initial={{ y: 6, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -6, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 30,
                }}
                className="block"
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </Badge>
          <motion.span
            animate={{ rotate: section.open ? 180 : 0 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="flex text-muted-foreground"
          >
            <ChevronDown className="size-3.5" />
          </motion.span>
        </>
      )}
    </div>
  );
}

function FlatItemList({
  items,
  selectedKey,
  onSelect,
  onRemove,
}: {
  items: CanvasItem[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
}) {
  const { active, over } = useDndContext();
  const activeData = active?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | undefined;
  const overData = over?.data.current as
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-root" }
    | { source: "palette" }
    | undefined;

  const dropIndicatorIdx = (() => {
    if (!over || !activeData) return -1;
    if (activeData.source !== "palette" && activeData.source !== "canvas") {
      return -1;
    }
    if (overData?.source !== "canvas") return -1;
    if (activeData.source === "canvas" && activeData.item.key === over.id) {
      return -1;
    }
    return items.findIndex((m) => m.key === over.id);
  })();

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-1.5">
      <AnimatePresence mode="popLayout">
        {items.flatMap((m, idx) => {
          const nodes: React.ReactNode[] = [];
          if (idx === dropIndicatorIdx) {
            nodes.push(
              <motion.div
                key={`drop-line-flat-${idx}`}
                layout
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="-my-[3.75px] h-[1.5px] rounded-full bg-primary"
              />
            );
          }
          nodes.push(
            <motion.div
              key={m.key}
              layout={active ? false : "position"}
              layoutDependency={items.length}
              initial={{ opacity: 0, y: 1.5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                layout: {
                  type: "spring",
                  stiffness: 520,
                  damping: 44,
                },
                opacity: {
                  duration: 0.32,
                  delay: idx * 0.025,
                  ease: [0.22, 1, 0.36, 1],
                },
                y: {
                  duration: 0.32,
                  delay: idx * 0.025,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
            >
              <SortableCanvasCard
                item={m}
                selected={selectedKey === m.key}
                onSelect={() => onSelect(m.key)}
                onRemove={() => onRemove(m.key)}
              />
            </motion.div>
          );
          return nodes;
        })}
      </AnimatePresence>
    </div>
  );
}

function SortableCanvasGroup({
  group,
  selectedKey,
  onSelect,
  onRemove,
  open,
  onOpenChange,
  laneIndex,
  laneRow,
}: {
  group: CanvasGroup;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  laneIndex?: LaneIndex;
  laneRow?: LaneIndex;
}) {
  const sortableId =
    laneIndex == null
      ? `canvas-group-${group.kind}`
      : `canvas-group-${group.kind}-r${laneRow ?? 0}c${laneIndex}`;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableId,
    data: {
      source: "canvas-group",
      group,
      lane: laneIndex,
      row: laneRow,
    },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(isDragging && "opacity-40")}
    >
      <CanvasGroupBody
        group={group}
        selectedKey={selectedKey}
        onSelect={onSelect}
        onRemove={onRemove}
        open={open}
        onOpenChange={onOpenChange}
        laneIndex={laneIndex}
        laneRow={laneRow}
        dragHandleRef={setActivatorNodeRef}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
}

function CanvasGroupBody({
  group,
  selectedKey,
  onSelect,
  onRemove,
  open,
  onOpenChange,
  laneIndex,
  laneRow,
  dragHandleRef,
  dragHandleProps,
}: {
  group: CanvasGroup;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  laneIndex?: LaneIndex;
  laneRow?: LaneIndex;
  dragHandleRef?: (el: HTMLElement | null) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
}) {
  const [label, setLabel] = React.useState(groupLabels[group.kind]);
  const [editing, setEditing] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const { active, over } = useDndContext();
  const activeData = active?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | undefined;
  const overData = over?.data.current as
    | { source: "palette" }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group"; group: CanvasGroup }
    | undefined;
  const dropIndicatorIdx = (() => {
    if (!over || !activeData) return -1;
    if (activeData.source !== "palette" && activeData.source !== "canvas") {
      return -1;
    }
    if (overData?.source === "canvas") {
      if (overData.item.kind !== group.kind) return -1;
      if (laneIndex != null && (overData.item.lane ?? 0) !== laneIndex) {
        return -1;
      }
      if (laneRow != null && (overData.item.row ?? 0) !== laneRow) {
        return -1;
      }
      if (
        activeData.source === "canvas" &&
        activeData.item.key === over.id
      ) {
        return -1;
      }
      return group.items.findIndex((m) => m.key === over.id);
    }
    if (overData?.source === "canvas-group") {
      if (overData.group.kind !== group.kind) return -1;
      const groupLane = overData.group.items[0]?.lane ?? 0;
      const groupRow = overData.group.items[0]?.row ?? 0;
      if (laneIndex != null && groupLane !== laneIndex) return -1;
      if (laneRow != null && groupRow !== laneRow) return -1;
      if (group.items.length === 0) return 0;
    }
    return -1;
  })();

  React.useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commitEdit = () => {
    setEditing(false);
    if (!label.trim()) setLabel(groupLabels[group.kind]);
  };

  const cancelEdit = () => {
    setLabel(groupLabels[group.kind]);
    setEditing(false);
  };

  return (
    <div className="flex flex-col px-0.5">
      <div className="group relative flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Drag group"
          ref={dragHandleRef}
          onClick={(e) => e.stopPropagation()}
          {...dragHandleProps}
          className="absolute top-1/2 -left-5 flex size-5 -translate-y-1/2 cursor-grab items-center justify-center rounded text-muted-foreground/40 opacity-0 transition-opacity hover:text-muted-foreground active:cursor-grabbing group-hover:opacity-100 focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none"
        >
          <GripVertical className="size-4" />
        </button>
        <div
          role="button"
          aria-expanded={open}
          tabIndex={editing ? -1 : 0}
          onClick={(e) => {
            if (editing) return;
            e.stopPropagation();
            onOpenChange(!open);
          }}
          onKeyDown={(e) => {
            if (editing) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenChange(!open);
            }
          }}
          className="flex flex-1 cursor-pointer items-center gap-1.5 text-left focus-visible:outline-none"
        >
          {editing ? (
            <input
              ref={inputRef}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={commitEdit}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") {
                  e.preventDefault();
                  (e.currentTarget as HTMLInputElement).blur();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelEdit();
                }
              }}
              className="h-5 flex-1 rounded-sm bg-background px-1.5 text-[11px] font-medium tracking-wider uppercase text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          ) : (
            <>
              <span className="group/label flex items-center gap-1.5">
                <h5
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    setEditing(true);
                  }}
                  className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground"
                >
                  {label}
                </h5>
                <button
                  type="button"
                  aria-label={`Rename ${label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditing(true);
                  }}
                  className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/label:opacity-100 focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none"
                >
                  <Pencil className="size-3" />
                </button>
              </span>
              <Badge
                variant="outline"
                className="ml-auto h-5 min-w-5 overflow-hidden bg-background px-2 text-[10px] text-muted-foreground tabular-nums"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={group.items.length}
                    initial={{ y: 6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -6, opacity: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 30,
                    }}
                    className="block"
                  >
                    {group.items.length}
                  </motion.span>
                </AnimatePresence>
              </Badge>
              <motion.span
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
                className="flex text-muted-foreground"
              >
                <ChevronDown className="size-3.5" />
              </motion.span>
            </>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <BodyContainer>
            <SortableContext
              items={group.items.map((m) => m.key)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-1.5 pt-2.5 pb-2">
                <AnimatePresence mode="popLayout">
                  {group.items.flatMap((m, idx) => {
                    const nodes: React.ReactNode[] = [];
                    if (idx === dropIndicatorIdx) {
                      nodes.push(
                        <motion.div
                          key={`drop-line-${group.kind}`}
                          layout
                          aria-hidden
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.12 }}
                          className="-my-[3.75px] h-[1.5px] rounded-full bg-primary"
                        />
                      );
                    }
                    nodes.push(
                      <motion.div
                        key={m.key}
                        layout={active ? false : "position"}
                        layoutDependency={group.items.length}
                        initial={{ opacity: 0, y: 1.5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          layout: {
                            type: "spring",
                            stiffness: 520,
                            damping: 44,
                          },
                          opacity: {
                            duration: 0.32,
                            delay: idx * 0.025,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          y: {
                            duration: 0.32,
                            delay: idx * 0.025,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                      >
                        <SortableCanvasCard
                          item={m}
                          selected={selectedKey === m.key}
                          onSelect={() => onSelect(m.key)}
                          onRemove={() => onRemove(m.key)}
                        />
                      </motion.div>
                    );
                    return nodes;
                  })}
                  {dropIndicatorIdx === group.items.length ? (
                    <motion.div
                      key={`drop-line-${group.kind}-end`}
                      layout
                      aria-hidden
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="-my-[3.75px] h-[1.5px] rounded-full bg-primary"
                    />
                  ) : null}
                </AnimatePresence>
              </div>
            </SortableContext>
          </BodyContainer>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function BodyContainer({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = React.useState(false);
  React.useEffect(() => {
    const t = window.setTimeout(() => setExpanded(true), 360);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <motion.div
      key="body"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{
        height: { duration: 0.32, ease: [0.32, 0.72, 0, 1] },
        opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{ overflow: expanded ? "visible" : "hidden" }}
    >
      {children}
    </motion.div>
  );
}

export function SortableCanvasCard({
  item,
  selected,
  onSelect,
  onRemove,
}: {
  item: CanvasItem;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    active,
  } = useSortable({
    id: item.key,
    data: { source: "canvas", item },
  });

  const dragData = active?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | undefined;
  const paletteDragActive = dragData?.source === "palette";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "group relative before:absolute before:inset-y-0 before:-left-6 before:w-6 before:content-['']",
        isDragging && "opacity-0"
      )}
    >
      <button
        type="button"
        aria-label={`Drag ${item.name}`}
        ref={setActivatorNodeRef}
        onClick={(e) => e.stopPropagation()}
        {...attributes}
        {...listeners}
        className={cn(
          "absolute top-1/2 -left-5 z-10 flex size-5 -translate-y-1/2 cursor-grab items-center justify-center rounded text-muted-foreground/40 opacity-0 transition-opacity hover:text-muted-foreground active:cursor-grabbing focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none",
          !active && "group-hover:opacity-100"
        )}
      >
        <GripVertical className="size-4" />
      </button>
      <CanvasCardBody
        item={item}
        selected={selected && !paletteDragActive}
        onSelect={onSelect}
        onRemove={onRemove}
      />
    </div>
  );
}

function CanvasCardBody({
  item: m,
  selected,
  onSelect,
  onRemove,
  dragging,
}: {
  item: CanvasItem;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  dragging?: boolean;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "group/card relative flex items-center gap-2 rounded-lg border bg-background px-2.5 py-2 outline-none transition-colors",
        dragging ? "cursor-grabbing" : "cursor-pointer",
        "hover:border-primary focus-visible:border-primary",
        dragging ? "border-primary shadow-xl" : "shadow-xs",
        !dragging && selected && "border-primary"
      )}
    >
      <m.icon
        aria-hidden
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-colors group-hover/card:text-primary",
          selected && "text-primary"
        )}
      />

      <span className="min-w-0 flex-1 truncate text-sm font-medium">
        {m.name}
      </span>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={`Remove ${m.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/card:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
        >
          <Trash2 className="size-3.5" />
        </button>
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label={`About ${m.name}`}
                onClick={(e) => e.stopPropagation()}
                className="flex size-5 shrink-0 cursor-default items-center justify-center rounded text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
              >
                <Info className="size-3.5" />
              </button>
            }
          />
          <TooltipContent className="max-w-xs">{m.description}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

function LaneHeader({
  title,
  onTitleChange,
  fallback,
}: {
  title: string;
  onTitleChange: (t: string) => void;
  fallback: string;
}) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(title);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(title);
  }, [title]);

  React.useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (!next) {
      setDraft(title || fallback);
      return;
    }
    if (next !== title) onTitleChange(next);
  };

  const cancel = () => {
    setDraft(title || fallback);
    setEditing(false);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="group flex h-9 shrink-0 items-center gap-1.5 border-b bg-background px-4"
    >
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") {
              e.preventDefault();
              (e.currentTarget as HTMLInputElement).blur();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          className="h-5 flex-1 rounded-sm bg-background px-1.5 text-[11px] font-medium tracking-wider uppercase text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      ) : (
        <>
          <h5
            onDoubleClick={() => setEditing(true)}
            className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground"
          >
            {title || fallback}
          </h5>
          <button
            type="button"
            aria-label={`Rename ${title || fallback}`}
            onClick={() => setEditing(true)}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none"
          >
            <Pencil className="size-3" />
          </button>
        </>
      )}
    </div>
  );
}

export function CanvasCardPreview({ module: m }: { module: CanvasItem }) {
  return (
    <div className="mx-auto w-full max-w-[760px]">
      <CanvasCardBody
        item={m}
        selected={false}
        onSelect={() => {}}
        onRemove={() => {}}
        dragging
      />
    </div>
  );
}

function CompactEmpty({ isOver = false }: { isOver?: boolean }) {
  const { active } = useDndContext();
  const dragData = active?.data.current as
    | { source: "palette" }
    | { source: "canvas" }
    | { source: "canvas-group" }
    | undefined;
  const dragActive =
    dragData?.source === "palette" || dragData?.source === "canvas";
  const highlight = dragActive && isOver;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
      <p
        className={cn(
          "text-center text-xs text-muted-foreground transition-colors",
          highlight && "text-primary"
        )}
      >
        {highlight ? "Drop to place" : "Drag a module from the left"}
      </p>
    </div>
  );
}

function EmptyCanvas() {
  const { active } = useDndContext();
  const dragData = active?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas" }
    | { source: "canvas-group" }
    | undefined;
  const dragActive =
    dragData?.source === "palette" || dragData?.source === "canvas";

  return (
    <div className="flex flex-1 items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
        className="flex w-full max-w-[420px] flex-col items-center gap-3 px-8 py-10 text-center"
      >
        <LayoutTemplate
          className={cn(
            "size-4 text-muted-foreground transition-colors",
            dragActive && "text-primary"
          )}
        />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">
            {dragActive ? "Drop to place" : "Build your form"}
          </p>
          <p className="text-xs leading-snug text-muted-foreground">
            Drag a module from the left, click to add, or press{" "}
            <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border bg-background px-1 font-mono text-[10px] font-medium text-muted-foreground">
              /
            </kbd>{" "}
            to search.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export function CanvasGroupPreview({ group }: { group: CanvasGroup }) {
  return (
    <div className="mx-auto w-full max-w-[760px] rounded-lg border border-primary bg-background/95 p-2 shadow-xl ring-2 ring-primary/20 backdrop-blur">
      <div className="flex items-center gap-1.5 px-0.5 pb-1.5">
        <GripVertical className="size-4 text-muted-foreground" />
        <h5 className="text-[11px] font-medium tracking-wider uppercase text-muted-foreground">
          {groupLabels[group.kind]}
        </h5>
      </div>
      <div className="flex flex-col gap-1.5">
        {group.items.slice(0, 3).map((m) => (
          <div
            key={m.key}
            className="flex items-center gap-2 rounded-md border bg-background p-2.5 shadow-xs"
          >
            <m.icon
              aria-hidden
              className="size-3.5 shrink-0 text-primary"
            />
            <span className="truncate text-xs font-medium">{m.name}</span>
          </div>
        ))}
        {group.items.length > 3 ? (
          <span className="px-1 text-[10px] text-muted-foreground/70">
            +{group.items.length - 3} more
          </span>
        ) : null}
      </div>
    </div>
  );
}

