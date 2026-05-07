"use client";

import { motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";

import { listItem, listStagger } from "./motion-variants";
import { sectionsByKey, type SectionKey } from "./sections";

const MIN_LEFT_WIDTH = 240;
const MAX_LEFT_WIDTH = 640;

const REFERENCE_KEYS: SectionKey[] = [
  "task",
  "custom-fields",
  "history",
  "grades",
];

const AUTHORING_KEYS: SectionKey[] = [
  "prompt",
  "playground",
  "trajectory",
  "golden-response",
  "rubric",
  "review",
];

export function SplitLayout() {
  const [leftWidth, setLeftWidth] = React.useState(360);
  const [isDragging, setIsDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const onResizerDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    const startX = e.clientX;
    const startWidth = leftWidth;
    const onMove = (m: MouseEvent) => {
      const next = Math.min(
        MAX_LEFT_WIDTH,
        Math.max(MIN_LEFT_WIDTH, startWidth + (m.clientX - startX))
      );
      setLeftWidth(next);
    };
    const onUp = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <div
      ref={containerRef}
      className="flex flex-1 overflow-hidden bg-background"
      style={isDragging ? { cursor: "col-resize", userSelect: "none" } : undefined}
    >
      <aside
        style={{ width: leftWidth }}
        className="flex shrink-0 flex-col overflow-y-auto border-r"
      >
        <div className="border-b px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Low frequency use
        </div>
        <motion.div
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3 px-4 pt-4 pb-16"
        >
          {REFERENCE_KEYS.map((k) => {
            const s = sectionsByKey[k];
            return (
              <motion.div key={s.key} variants={listItem}>
                <Section
                  title={s.title}
                  icon={s.icon}
                  info={s.info}
                  actions={s.actions}
                  defaultOpen={s.defaultOpen ?? k === "task"}
                  className="bg-muted"
                >
                  {s.body}
                </Section>
              </motion.div>
            );
          })}
        </motion.div>
      </aside>
      <div
        role="separator"
        aria-orientation="vertical"
        onMouseDown={onResizerDown}
        className="group relative -ml-px w-px shrink-0 cursor-col-resize bg-border"
      >
        <div className="absolute inset-y-0 -left-1 -right-1 transition-colors group-hover:bg-primary/10" />
        <div
          className={`absolute inset-y-0 left-0 w-px transition-colors ${
            isDragging ? "bg-primary" : "group-hover:bg-primary"
          }`}
        />
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="border-b bg-background px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          High frequency use
        </div>
        <motion.div
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3 px-4 pt-4 pb-16"
        >
          {AUTHORING_KEYS.map((k) => {
            const s = sectionsByKey[k];
            return (
              <motion.div key={s.key} variants={listItem}>
                <Section
                  title={s.title}
                  icon={s.icon}
                  info={s.info}
                  actions={s.actions}
                  defaultOpen={s.defaultOpen}
                  className="bg-muted"
                >
                  {s.body}
                </Section>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
