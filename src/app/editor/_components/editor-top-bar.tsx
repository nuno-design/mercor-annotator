"use client";

import {
  Check,
  ChevronDown,
  FolderOpen,
  PencilLine,
  Play,
  Redo2,
  Rocket,
  Save,
  Undo2,
} from "lucide-react";
import * as React from "react";

import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type EditMode = "edit" | "preview";

type CrumbLevel = {
  value: string;
  options: string[];
};

const breadcrumb: CrumbLevel[] = [
  {
    value: "All Worlds",
    options: ["All Worlds", "Recently viewed", "Shared with me", "Archived"],
  },
  {
    value: "Cornerstone Test",
    options: [
      "Cornerstone Test",
      "Lighthouse Beta",
      "Mariner Pilot",
      "Pinecone Sandbox",
      "Aurora Eval",
    ],
  },
];

const currentLayout = "Editor";

export function EditorTopBar({
  mode,
  onModeChange,
}: {
  mode: EditMode;
  onModeChange: (mode: EditMode) => void;
}) {
  return (
    <div className="grid h-11 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-b bg-background pl-1 pr-3">
      <nav className="flex min-w-0 items-center gap-0.5 text-xs">
        {breadcrumb.map((item) => (
          <React.Fragment key={item.value}>
            <CrumbButton item={item} />
            <span aria-hidden className="text-muted-foreground/60 select-none">
              /
            </span>
          </React.Fragment>
        ))}
        <span className="truncate px-2 font-medium text-foreground">
          {currentLayout}
        </span>
      </nav>

      <div
        role="tablist"
        aria-label="Editor mode"
        className="inline-flex h-7 items-center gap-0.5 rounded-md border bg-muted-foreground/8 p-0.5"
      >
        <ModeTab
          active={mode === "edit"}
          onClick={() => onModeChange("edit")}
          icon={<PencilLine className="size-3.5" />}
          label="Edit"
        />
        <ModeTab
          active={mode === "preview"}
          onClick={() => onModeChange("preview")}
          icon={<Play className="size-3.5" />}
          label="Preview"
        />
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <div className="inline-flex h-7 items-center overflow-hidden rounded-[min(var(--radius-md),12px)] border border-border bg-background shadow-xs">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Undo"
            className="size-7 rounded-none border-0 shadow-none"
          >
            <Undo2 />
          </Button>
          <div className="h-full w-px bg-border" />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Redo"
            className="size-7 rounded-none border-0 shadow-none"
          >
            <Redo2 />
          </Button>
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size="icon-sm" variant="outline" aria-label="Templates">
                <FolderOpen />
              </Button>
            }
          />
          <TooltipContent>Templates</TooltipContent>
        </Tooltip>
        <Button size="sm" variant="outline">
          <Save />
          Save
        </Button>
        <Button size="sm">
          <Rocket />
          Deploy
        </Button>
      </div>
    </div>
  );
}

function CrumbButton({ item }: { item: CrumbLevel }) {
  const [value, setValue] = React.useState(item.value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-foreground/80"
          />
        }
      >
        {value}
        <ChevronDown
          className="text-muted-foreground/70"
          data-icon="inline-end"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="min-w-44 border-border shadow-xl"
      >
        <div className="flex flex-col gap-0.5">
          {item.options.map((option) => {
            const isCurrent = option === value;
            return (
              <DropdownMenuItem
                key={option}
                onClick={() => setValue(option)}
                className={cn(
                  "flex w-full items-center gap-1 px-2 py-1 text-xs",
                  isCurrent &&
                    "bg-indigo-50 text-primary focus:bg-indigo-50 focus:text-primary"
                )}
              >
                <span className="truncate font-medium">{option}</span>
                {isCurrent ? (
                  <Check
                    className="ml-auto size-3.5 text-primary"
                    strokeWidth={3}
                  />
                ) : null}
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "relative inline-flex h-6 cursor-pointer items-center gap-1.5 rounded px-2 text-xs font-medium transition-colors",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {active ? (
        <motion.span
          layoutId="editor-mode-pill"
          className="absolute inset-0 rounded border border-border bg-background shadow-xs"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      ) : null}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
      </span>
    </button>
  );
}
