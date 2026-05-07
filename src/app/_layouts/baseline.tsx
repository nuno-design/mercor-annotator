"use client";

import { Section } from "@/components/section";

import { sections } from "./sections";

export function BaselineLayout() {
  return (
    <div className="flex-1 overflow-auto bg-background px-3 pt-6 pb-4">
      <div className="mx-auto flex w-full max-w-[800px] flex-col gap-1.5">
        {sections.map((s, i) => (
          <Section
            key={s.key}
            title={s.title}
            icon={s.icon}
            info={s.info}
            actions={s.actions}
            defaultOpen={i === 0}
          >
            {s.body}
          </Section>
        ))}
      </div>
    </div>
  );
}
