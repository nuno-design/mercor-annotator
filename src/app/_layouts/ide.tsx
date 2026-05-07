"use client";

import * as React from "react";

import { Section } from "@/components/section";
import { cn } from "@/lib/utils";

import { sections, sectionsByKey } from "./sections";

export function IdeLayout() {
  const [activeKey, setActiveKey] = React.useState<string>(sections[0].key);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible[0]) {
          setActiveKey(visible[0].target.id.replace("ide-section-", ""));
        }
      },
      { root, rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(`ide-section-${s.key}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const historyRef = sectionsByKey["history"];

  return (
    <div className="flex flex-1 overflow-hidden bg-background">
      {/* Left: section nav rail */}
      <aside className="hidden w-56 shrink-0 flex-col overflow-y-auto border-r px-3 pt-3 pb-6 lg:flex">
        <nav className="flex flex-col gap-0.5">
          {sections.map((s) => {
            const isActive = activeKey === s.key;
            return (
              <a
                key={s.key}
                href={`#ide-section-${s.key}`}
                className={cn(
                  "group flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                  isActive
                    ? "bg-indigo-50 font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  "[&>span:first-child>svg]:size-3.5",
                  isActive && "[&>span:first-child>svg]:text-primary"
                )}
              >
                <span className="flex shrink-0 items-center">{s.icon}</span>
                <span className="truncate">{s.title}</span>
              </a>
            );
          })}
        </nav>
      </aside>

      {/* Center: work surface */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pt-5 pb-16">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
          {sections.map((s) => (
            <div
              key={s.key}
              id={`ide-section-${s.key}`}
              className="scroll-mt-4"
            >
              <Section
                title={s.title}
                icon={s.icon}
                info={s.info}
                actions={s.actions}
                defaultOpen={s.defaultOpen}
              >
                {s.body}
              </Section>
            </div>
          ))}
        </div>
      </div>

      {/* Right: history reference */}
      <aside className="hidden w-[300px] shrink-0 flex-col overflow-y-auto border-l xl:flex">
        <div className="border-b px-4 py-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          History
        </div>
        <div className="flex flex-1 flex-col px-3 py-4">{historyRef.body}</div>
      </aside>
    </div>
  );
}
