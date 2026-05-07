"use client";

import { Info, Settings2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { type ModuleDef } from "./modules";
import {
  type ConfigSection,
  type FieldDef,
  getModuleConfig,
} from "./module-configs";

export function ConfigPanel({
  module: m,
  open,
  onClose,
  width,
  dragging,
}: {
  module: ModuleDef | null;
  open: boolean;
  onClose: () => void;
  width: number;
  dragging?: boolean;
}) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.aside
          key="config-panel"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{
            width: dragging
              ? { duration: 0 }
              : { duration: 0.32, ease: [0.32, 0.72, 0, 1] },
            opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{ overflow: "hidden" }}
          className="shrink-0 bg-background"
        >
          <div style={{ width }} className="flex h-full flex-col">
            <div className="flex h-11 shrink-0 items-center justify-between px-3">
              <span className="flex h-7 min-w-0 items-center truncate text-sm font-medium leading-none">
                {m ? m.name : "Configure"}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Close panel"
                onClick={onClose}
              >
                <X className="size-3.5" />
              </Button>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                {m ? (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-full flex-col overflow-y-auto px-3 pb-6"
                  >
                    <p className="text-xs leading-snug text-muted-foreground">
                      {m.description}
                    </p>
                    <ConfigBody module={m} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center"
                  >
                    <Settings2 className="size-4 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      Select a module to configure
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

function ConfigBody({ module: m }: { module: ModuleDef }) {
  const sections = React.useMemo(
    () => getModuleConfig(m.id, m.name, m.kind),
    [m.id, m.name, m.kind]
  );

  return (
    <div className="mt-5 flex flex-col">
      {sections.map((section, i) => (
        <div
          key={section.label ?? i}
          className={cn(
            "flex flex-col gap-3",
            i > 0 && "mt-4 border-t border-border pt-4"
          )}
        >
          {section.label ? (
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {section.label}
            </span>
          ) : null}
          {section.fields.map((field) => (
            <FieldRenderer key={field.key} field={field} />
          ))}
        </div>
      ))}
    </div>
  );
}

function FieldRenderer({ field }: { field: FieldDef }) {
  switch (field.type) {
    case "text":
      return (
        <FieldRow label={field.label} info={field.info}>
          <input
            type="text"
            placeholder={field.placeholder}
            defaultValue={field.defaultValue}
            className={cn(
              "h-7 w-full rounded-md border border-border bg-background px-2 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              field.mono && "font-mono"
            )}
          />
        </FieldRow>
      );
    case "textarea":
      return (
        <FieldRow label={field.label} info={field.info}>
          <textarea
            placeholder={field.placeholder}
            defaultValue={field.defaultValue}
            rows={field.rows ?? 4}
            className="w-full resize-y rounded-md border border-border bg-background px-2 py-1.5 text-xs leading-snug shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          />
        </FieldRow>
      );
    case "select":
      return (
        <FieldRow label={field.label} info={field.info}>
          <div className="relative">
            <select
              defaultValue={field.defaultValue}
              className="h-7 w-full appearance-none rounded-md border border-border bg-background pl-2 pr-7 text-xs shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {field.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 text-muted-foreground">
              <ChevronCaret />
            </span>
          </div>
        </FieldRow>
      );
    case "toggle":
      return <Toggle field={field} />;
    case "number":
      return (
        <FieldRow label={field.label} info={field.info}>
          <div className="relative">
            <input
              type="number"
              defaultValue={field.defaultValue}
              placeholder={field.placeholder}
              min={field.min}
              max={field.max}
              step={field.step}
              className={cn(
                "h-7 w-full rounded-md border border-border bg-background px-2 text-xs shadow-xs tabular-nums placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                field.suffix && "pr-10"
              )}
            />
            {field.suffix ? (
              <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[10px] uppercase tracking-wider text-muted-foreground">
                {field.suffix}
              </span>
            ) : null}
          </div>
        </FieldRow>
      );
  }
}

function FieldRow({
  label,
  info,
  children,
}: {
  label: string;
  info?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center gap-1 text-xs font-medium text-foreground">
        {label}
        {info ? <InfoTip text={info} /> : null}
      </span>
      {children}
    </label>
  );
}

function InfoTip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            tabIndex={-1}
            aria-label="More info"
            onClick={(e) => e.preventDefault()}
            className="flex size-4 shrink-0 cursor-default items-center justify-center rounded text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
          >
            <Info className="size-3" />
          </button>
        }
      />
      <TooltipContent className="max-w-xs">{text}</TooltipContent>
    </Tooltip>
  );
}

function Toggle({
  field,
}: {
  field: Extract<FieldDef, { type: "toggle" }>;
}) {
  const [on, setOn] = React.useState(field.defaultValue ?? false);
  const tip = field.info ?? field.description;
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <span className="flex min-w-0 flex-1 items-center gap-1 text-xs font-medium text-foreground">
        {field.label}
        {tip ? <InfoTip text={tip} /> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => setOn((v) => !v)}
        className={cn(
          "relative mt-0.5 block h-4 w-7 shrink-0 cursor-pointer rounded-full border border-border transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
          on ? "bg-primary" : "bg-muted-foreground/15"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-px left-px size-3 rounded-full bg-background shadow-sm transition-transform",
            on ? "translate-x-3" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

function ChevronCaret() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M2.5 4l2.5 2.5L7.5 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
