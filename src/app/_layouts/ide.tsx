"use client";

import { motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";
import { cn } from "@/lib/utils";

import { listItem, listStagger } from "./motion-variants";
import { sections, sectionsByKey } from "./sections";

export function IdeLayout() {
  const [activeKey, setActiveKey] = React.useState<string>(sections[0].key);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const suppressUntilRef = React.useRef(0);

  React.useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;

    const update = () => {
      if (Date.now() < suppressUntilRef.current) return;

      const atBottom =
        root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      if (atBottom) {
        setActiveKey(sections[sections.length - 1].key);
        return;
      }
      if (root.scrollTop <= 2) {
        setActiveKey(sections[0].key);
        return;
      }

      const triggerY = root.getBoundingClientRect().top + 80;
      let current = sections[0].key;
      for (const s of sections) {
        const el = document.getElementById(`ide-section-${s.key}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = s.key;
        } else {
          break;
        }
      }
      setActiveKey(current);
    };

    update();
    root.addEventListener("scroll", update, { passive: true });
    return () => root.removeEventListener("scroll", update);
  }, []);

  const historyRef = sectionsByKey["history"];

  return (
    <div className="flex flex-1 overflow-hidden bg-background">
      {/* Left: document outline */}
      <aside className="hidden w-56 shrink-0 flex-col overflow-y-auto border-r px-5 pt-5 pb-6 lg:flex">
        <div className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Sections
        </div>
        <motion.nav
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="relative flex flex-col gap-0.5"
        >
          <div className="absolute inset-y-1 left-0 w-[1.5px] bg-border" />
          {sections.map((s) => {
            const isActive = activeKey === s.key;
            return (
              <motion.a
                variants={listItem}
                key={s.key}
                href={`#ide-section-${s.key}`}
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.getElementById(`ide-section-${s.key}`);
                  if (!el) return;
                  suppressUntilRef.current = Date.now() + 800;
                  setActiveKey(s.key);
                  el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className={cn(
                  "relative block py-1.5 pl-3 text-[13px] leading-tight transition-colors",
                  isActive
                    ? "font-medium text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="ide-nav-rail"
                    className="absolute inset-y-1 left-0 w-[1.5px] bg-primary"
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 38,
                    }}
                  />
                ) : null}
                <span className="block truncate">{s.title}</span>
              </motion.a>
            );
          })}
        </motion.nav>
      </aside>

      {/* Center: work surface */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pt-5 pb-[70vh]">
        <motion.div
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[760px] flex-col gap-3"
        >
          {sections.map((s) => (
            <motion.div
              key={s.key}
              variants={listItem}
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
            </motion.div>
          ))}
        </motion.div>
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
