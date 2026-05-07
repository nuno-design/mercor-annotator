"use client";

import { Section } from "@/components/section";

import { sectionsByKey, type SectionKey } from "./sections";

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
  return (
    <div className="flex flex-1 overflow-hidden bg-background">
      <aside className="flex w-[360px] shrink-0 flex-col overflow-y-auto border-r">
        <div className="border-b px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Low frequency use
        </div>
        <div className="flex flex-col gap-3 px-4 pt-4 pb-16">
          {REFERENCE_KEYS.map((k) => {
            const s = sectionsByKey[k];
            return (
              <Section
                key={s.key}
                title={s.title}
                icon={s.icon}
                info={s.info}
                actions={s.actions}
                defaultOpen={s.defaultOpen ?? k === "task"}
                className="bg-muted"
              >
                {s.body}
              </Section>
            );
          })}
        </div>
      </aside>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="border-b bg-background px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          High frequency use
        </div>
        <div className="flex flex-col gap-3 px-4 pt-4 pb-16">
          {AUTHORING_KEYS.map((k) => {
            const s = sectionsByKey[k];
            return (
              <Section
                key={s.key}
                title={s.title}
                icon={s.icon}
                info={s.info}
                actions={s.actions}
                defaultOpen={s.defaultOpen}
                className="bg-muted"
              >
                {s.body}
              </Section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
