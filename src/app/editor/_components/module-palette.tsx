"use client";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { listItem, listStagger } from "@/app/_layouts/motion-variants";
import { cn } from "@/lib/utils";

import { type ModuleDef, type ModuleKind } from "./modules";

const sectionOrder: { kind: ModuleKind; label: string }[] = [
  { kind: "display", label: "Display" },
  { kind: "input", label: "Input" },
  { kind: "navigation", label: "Navigation" },
  { kind: "grading", label: "Grading" },
];


export function ModulePalette({
  modules,
  width,
  onAdd,
  flat = false,
}: {
  modules: ModuleDef[];
  width: number;
  onAdd: (module: ModuleDef) => void;
  flat?: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredModules = React.useMemo(
    () =>
      query
        ? modules.filter((m) =>
            m.name.toLowerCase().includes(query.toLowerCase())
          )
        : modules,
    [modules, query]
  );

  const groups = React.useMemo(
    () =>
      sectionOrder.map(({ kind, label }) => ({
        kind,
        label,
        items: filteredModules.filter((m) => m.kind === kind),
      })),
    [filteredModules]
  );

  return (
    <aside
      style={{ width }}
      className="flex shrink-0 flex-col bg-background"
    >
      <div className="flex h-11 shrink-0 items-center px-3">
        <span className="text-sm font-medium">Modules</span>
      </div>

      <div className="px-3 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules…"
            data-palette-search
            className="h-7 w-full rounded-md border border-border bg-background pl-7 pr-7 text-xs font-medium shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1.5 flex size-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground/70 transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {(() => {
          const searching = query.trim().length > 0;
          if (flat) {
            if (filteredModules.length === 0) {
              return (
                <div className="flex flex-col items-center gap-1 px-3 pt-6 pb-4 text-center">
                  <p className="text-xs font-medium text-foreground">
                    No modules found
                  </p>
                  {searching ? (
                    <p className="text-[11px] leading-snug text-muted-foreground">
                      Nothing matches “{query}”.
                    </p>
                  ) : null}
                </div>
              );
            }
            return (
              <SortableContext
                items={filteredModules.map((m) => `palette-${m.id}`)}
                strategy={verticalListSortingStrategy}
              >
                <motion.div
                  variants={listStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col gap-1.5 px-3 pb-3"
                >
                  {filteredModules.map((m) => (
                    <motion.div key={m.id} variants={listItem}>
                      <SortablePaletteCard module={m} onAdd={onAdd} />
                    </motion.div>
                  ))}
                </motion.div>
              </SortableContext>
            );
          }
          const visibleGroups = searching
            ? groups.filter((g) => g.items.length > 0)
            : groups;
          if (searching && visibleGroups.length === 0) {
            return (
              <div className="flex flex-col items-center gap-1 px-3 pt-6 pb-4 text-center">
                <p className="text-xs font-medium text-foreground">
                  No modules found
                </p>
                <p className="text-[11px] leading-snug text-muted-foreground">
                  Nothing matches “{query}”.
                </p>
              </div>
            );
          }
          return visibleGroups.map((group, i) => (
            <React.Fragment key={group.kind}>
              {i > 0 ? <div className="mx-3 my-1 h-px bg-border" /> : null}
              <PaletteSection
                label={group.label}
                items={group.items}
                onAdd={onAdd}
                forceOpen={searching}
              />
            </React.Fragment>
          ));
        })()}
      </div>
    </aside>
  );
}

function PaletteSection({
  label,
  items,
  onAdd,
  forceOpen = false,
}: {
  label: string;
  items: ModuleDef[];
  onAdd: (module: ModuleDef) => void;
  forceOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const isOpen = forceOpen || open;
  const empty = items.length === 0;
  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setOpen((o) => !o)}
        disabled={forceOpen}
        className="group flex w-full cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none disabled:cursor-default disabled:opacity-100"
      >
        <span>{label}</span>
        <motion.span
          aria-hidden
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
          className="ml-auto flex"
        >
          <ChevronDown className="size-3" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.32, ease: [0.32, 0.72, 0, 1] },
              opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{ overflow: "hidden" }}
          >
            {empty ? (
              <p className="px-3 pb-3 text-[11px] leading-snug text-muted-foreground/70">
                All modules placed
              </p>
            ) : (
              <SortableContext
                items={items.map((m) => `palette-${m.id}`)}
                strategy={verticalListSortingStrategy}
              >
                <motion.div
                  variants={listStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col gap-1.5 px-3 pb-3"
                >
                  {items.map((m) => (
                    <motion.div key={m.id} variants={listItem}>
                      <SortablePaletteCard module={m} onAdd={onAdd} />
                    </motion.div>
                  ))}
                </motion.div>
              </SortableContext>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SortablePaletteCard({
  module: m,
  onAdd,
}: {
  module: ModuleDef;
  onAdd: (module: ModuleDef) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `palette-${m.id}`,
    data: { source: "palette", module: m },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        onAdd(m);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onAdd(m);
        }
      }}
      className={cn(isDragging && "opacity-0")}
    >
      <PaletteCardBody module={m} />
    </div>
  );
}

function PaletteCardBody({
  module: m,
  dragging,
}: {
  module: ModuleDef;
  dragging?: boolean;
}) {
  const Icon = m.icon;
  return (
    <div
      className={cn(
        "group flex w-full cursor-grab items-center gap-2 rounded-md border bg-background p-2.5 text-left transition-colors hover:border-primary active:cursor-grabbing",
        dragging
          ? "border-primary shadow-xl ring-2 ring-primary/20"
          : "shadow-xs"
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary",
          dragging && "text-primary"
        )}
        aria-hidden
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-xs font-medium">{m.name}</span>
        <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
          {m.description}
        </p>
      </div>
    </div>
  );
}

export function PaletteCardPreview({ module: m }: { module: ModuleDef }) {
  return (
    <div className="w-[276px]">
      <PaletteCardBody module={m} dragging />
    </div>
  );
}
