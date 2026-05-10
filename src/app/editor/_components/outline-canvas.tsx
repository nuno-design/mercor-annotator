"use client";

import { useDndContext, useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { LayoutTemplate, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { listItem, listStagger } from "@/app/_layouts/motion-variants";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import {
  type CanvasItem,
  type CustomSection,
  SortableCanvasCard,
} from "./editor-canvas";
import { type ModuleDef, type ModuleKind } from "./modules";

export type OutlineTab =
  | {
      type: "kind";
      kind: ModuleKind;
      label: string;
      items: CanvasItem[];
      onRename: (title: string) => void;
      onDelete: () => void;
    }
  | {
      type: "section";
      sectionId: string;
      label: string;
      items: CanvasItem[];
      onRename: (title: string) => void;
      onDelete: () => void;
    };

const tabKey = (t: OutlineTab) =>
  t.type === "kind" ? `kind-${t.kind}` : `sec-${t.sectionId}`;

export function OutlineCanvas({
  tabs,
  activeKey,
  onActiveChange,
  selectedKey,
  onSelect,
  onRemove,
  onDeselect,
  onAddSection,
}: {
  tabs: OutlineTab[];
  activeKey: string | null;
  onActiveChange: (key: string) => void;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  onRemove: (key: string) => void;
  onDeselect: () => void;
  onAddSection: (name?: string) => void;
}) {
  const [addingSection, setAddingSection] = React.useState(false);
  const [sectionDraft, setSectionDraft] = React.useState("");
  const addInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (addingSection) {
      addInputRef.current?.focus();
    }
  }, [addingSection]);

  const submitNewSection = () => {
    const name = sectionDraft.trim();
    setAddingSection(false);
    setSectionDraft("");
    onAddSection(name || undefined);
  };

  const cancelNewSection = () => {
    setAddingSection(false);
    setSectionDraft("");
  };

  const active = tabs.find((t) => tabKey(t) === activeKey) ?? tabs[0] ?? null;
  const activeIsSection = active?.type === "section";

  const { setNodeRef: setBodyRef, isOver: bodyOver } = useDroppable({
    id: "outline-body",
    data: active
      ? active.type === "kind"
        ? { source: "outline-body", kind: active.kind }
        : { source: "outline-body", sectionId: active.sectionId }
      : { source: "outline-body" },
  });

  const { active: dragActive, over } = useDndContext();
  const dragData = dragActive?.data.current as
    | { source: "palette"; module: ModuleDef }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | undefined;
  const overData = over?.data.current as
    | { source: "palette" }
    | { source: "canvas"; item: CanvasItem }
    | { source: "canvas-group" }
    | { source: "custom-section"; sectionId: string }
    | { source: "outline-tab"; kind?: string; sectionId?: string }
    | { source: "outline-body"; kind?: string; sectionId?: string }
    | undefined;
  const dragging =
    dragData?.source === "palette" || dragData?.source === "canvas";

  const dropIndicatorIdx = (() => {
    if (!active || !over || !dragData) return -1;
    if (dragData.source !== "palette" && dragData.source !== "canvas") {
      return -1;
    }
    if (overData?.source === "canvas") {
      const inActiveTab =
        active.type === "kind"
          ? overData.item.kind === active.kind && !overData.item.sectionId
          : overData.item.sectionId === active.sectionId;
      if (!inActiveTab) return -1;
      if (
        dragData.source === "canvas" &&
        dragData.item.key === over.id
      ) {
        return -1;
      }
      return active.items.findIndex((m) => m.key === over.id);
    }
    if (overData?.source === "outline-body") {
      const matchesActive =
        active.type === "kind"
          ? overData.kind === active.kind && !overData.sectionId
          : overData.sectionId === active.sectionId;
      if (!matchesActive) return -1;
      return active.items.length;
    }
    return -1;
  })();

  return (
    <div
      onClick={onDeselect}
      className="flex flex-1 overflow-hidden bg-muted"
    >
      <aside className="flex w-56 shrink-0 flex-col overflow-y-auto border-r bg-background py-3">
        <motion.nav
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-0.5 px-2"
        >
          {tabs.map((t) => (
            <OutlineTabItem
              key={tabKey(t)}
              tab={t}
              isActive={tabKey(t) === activeKey}
              onClick={() => onActiveChange(tabKey(t))}
            />
          ))}
        </motion.nav>
        {addingSection ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-2 mt-2 flex h-8 items-center gap-1.5 rounded-md border border-primary bg-background px-2 shadow-xs"
          >
            <Plus className="size-3.5 shrink-0 text-primary" />
            <input
              ref={addInputRef}
              value={sectionDraft}
              onChange={(e) => setSectionDraft(e.target.value)}
              onBlur={submitNewSection}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") {
                  e.preventDefault();
                  (e.currentTarget as HTMLInputElement).blur();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelNewSection();
                }
              }}
              placeholder="Section name…"
              className="h-5 min-w-0 flex-1 bg-transparent text-xs font-medium text-foreground placeholder:text-muted-foreground/70 outline-none"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setAddingSection(true);
            }}
            className="mx-2 mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-transparent px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:bg-background hover:text-foreground focus-visible:border-primary focus-visible:outline-none"
          >
            <Plus className="size-3.5" />
            Add section
          </button>
        )}
      </aside>
      <div
        ref={setBodyRef}
        className="flex flex-1 flex-col overflow-y-auto px-6 pt-5 pb-12"
      >
        {active ? (
          <div className="mx-auto flex w-full max-w-[760px] flex-col">
            <ActiveTabHeader tab={active} />
            {active.items.length === 0 ? (
              <div
                className={cn(
                  "flex items-center justify-center rounded-lg border border-dashed border-border px-3 py-8 text-xs leading-snug transition-colors",
                  dragging && bodyOver
                    ? "border-primary bg-primary/5 text-primary"
                    : "text-muted-foreground/70"
                )}
              >
                {dragging
                  ? "Drop to add"
                  : activeIsSection
                    ? "Drag modules into this section"
                    : "Drag modules into this tab"}
              </div>
            ) : (
              <SortableContext
                items={active.items.map((m) => m.key)}
                strategy={verticalListSortingStrategy}
              >
                <div
                  key={`outline-body-${activeKey}`}
                  className="flex flex-col gap-1.5"
                >
                  <AnimatePresence mode="popLayout">
                    {active.items.flatMap((m, idx) => {
                      const nodes: React.ReactNode[] = [];
                      if (idx === dropIndicatorIdx) {
                        nodes.push(
                          <motion.div
                            key={`outline-drop-line-${idx}`}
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
                          layout={dragActive ? false : "position"}
                          layoutDependency={active.items.length}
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
                    {dropIndicatorIdx === active.items.length ? (
                      <motion.div
                        key="outline-drop-line-end"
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
          </div>
        ) : (
          <EmptyOutline />
        )}
      </div>
    </div>
  );
}

function ActiveTabHeader({ tab }: { tab: OutlineTab }) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(tab.label);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(tab.label);
  }, [tab.label]);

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
      setDraft(tab.label);
      return;
    }
    if (next !== tab.label) tab.onRename(next);
  };

  const cancel = () => {
    setDraft(tab.label);
    setEditing(false);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="group mb-3 flex items-center gap-1.5"
    >
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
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
          className="h-7 min-w-0 flex-1 rounded-sm bg-background px-1.5 text-base font-medium text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      ) : (
        <>
          <h4
            onDoubleClick={() => setEditing(true)}
            className="text-base font-medium"
          >
            {tab.label}
          </h4>
          <button
            type="button"
            aria-label={`Rename ${tab.label}`}
            onClick={() => setEditing(true)}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-background hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 focus-visible:text-foreground focus-visible:outline-none"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${tab.label}`}
            onClick={() => tab.onDelete()}
            className="ml-auto flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-all hover:bg-background hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none"
          >
            <Trash2 className="size-3.5" />
          </button>
        </>
      )}
      <Badge
        variant="outline"
        className={cn(
          "h-5 min-w-5 bg-background px-2 text-[10px] text-muted-foreground tabular-nums",
          editing && "ml-auto"
        )}
      >
        {tab.items.length}
      </Badge>
    </div>
  );
}

function OutlineTabItem({
  tab,
  isActive,
  onClick,
}: {
  tab: OutlineTab;
  isActive: boolean;
  onClick: () => void;
}) {
  const id = `outline-tab-${tabKey(tab)}`;
  const { setNodeRef, isOver } = useDroppable({
    id,
    data:
      tab.type === "kind"
        ? { source: "outline-tab", kind: tab.kind }
        : { source: "outline-tab", sectionId: tab.sectionId },
  });
  const { active: dragActive } = useDndContext();
  const dragData = dragActive?.data.current as
    | { source: string }
    | undefined;
  const dragging =
    dragData?.source === "palette" || dragData?.source === "canvas";

  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(tab.label);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(tab.label);
  }, [tab.label]);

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
      setDraft(tab.label);
      return;
    }
    if (next !== tab.label) tab.onRename(next);
  };

  const cancel = () => {
    setDraft(tab.label);
    setEditing(false);
  };

  return (
    <motion.div
      ref={setNodeRef}
      variants={listItem}
      role="button"
      aria-pressed={isActive}
      tabIndex={editing ? -1 : 0}
      onClick={(e) => {
        if (editing) return;
        e.stopPropagation();
        onClick();
      }}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group relative flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-none",
        isActive
          ? "font-medium text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        dragging && isOver && !isActive && "bg-muted text-foreground"
      )}
    >
      {isActive ? (
        <motion.span
          layoutId="outline-tab-pill"
          className="absolute inset-0 rounded-md bg-indigo-50"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      ) : null}
      {dragging && isOver && !isActive ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-primary"
        />
      ) : null}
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
          className="relative h-5 flex-1 rounded-sm bg-background px-1.5 text-xs font-medium text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      ) : (
        <>
          <span className="relative flex min-w-0 flex-1 items-center gap-1">
            <span className="truncate">{tab.label}</span>
            <button
              type="button"
              aria-label={`Rename ${tab.label}`}
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
              className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/70 opacity-0 transition-all hover:bg-background hover:text-foreground group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <Pencil className="size-3" />
            </button>
          </span>
          <button
            type="button"
            aria-label={`Delete ${tab.label}`}
            onClick={(e) => {
              e.stopPropagation();
              tab.onDelete();
            }}
            className="relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground/70 opacity-0 transition-all hover:bg-background hover:text-destructive group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <Trash2 className="size-3" />
          </button>
          <Badge
            variant="outline"
            className={cn(
              "relative h-4 min-w-4 bg-background px-1.5 text-[10px] tabular-nums",
              isActive ? "text-primary" : "text-muted-foreground"
            )}
          >
            {tab.items.length}
          </Badge>
        </>
      )}
    </motion.div>
  );
}

function EmptyOutline() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-3 px-8 py-10 text-center">
        <LayoutTemplate className="size-4 text-muted-foreground" />
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">Build your form</p>
          <p className="text-xs leading-snug text-muted-foreground">
            Add a section to get started, then drop modules into the tab.
          </p>
        </div>
      </div>
    </div>
  );
}

export type { ModuleDef, CustomSection };
