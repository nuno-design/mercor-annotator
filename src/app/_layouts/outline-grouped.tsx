"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";
import { cn } from "@/lib/utils";

import { listItem, listStagger } from "./motion-variants";
import { phaseGroups } from "./phase-groups";
import { sectionsByKey } from "./sections";

export function OutlineGroupedLayout() {
  const [activeId, setActiveId] = React.useState<string>(phaseGroups[0].id);
  const active =
    phaseGroups.find((g) => g.id === activeId) ?? phaseGroups[0];

  return (
    <div className="flex flex-1 overflow-hidden bg-background">
      <aside className="hidden w-56 shrink-0 flex-col overflow-y-auto border-r px-3 pt-3 pb-6 lg:flex">
        <motion.nav
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-0.5"
        >
          {phaseGroups.map((g) => {
            const isActive = activeId === g.id;
            return (
              <motion.button
                variants={listItem}
                key={g.id}
                type="button"
                onClick={() => setActiveId(g.id)}
                className={cn(
                  "group relative flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors",
                  isActive
                    ? "font-medium text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  "[&_svg]:size-3.5",
                  isActive && "[&_svg]:text-primary"
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="outline-grouped-nav-pill"
                    className="absolute inset-0 rounded-md bg-indigo-50"
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 38,
                    }}
                  />
                ) : null}
                <span className="relative flex shrink-0 items-center">
                  {g.icon}
                </span>
                <span className="relative truncate">{g.label}</span>
              </motion.button>
            );
          })}
        </motion.nav>
      </aside>
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full flex-col gap-4"
          >
            <h2 className="text-xl font-medium tracking-tight">
              {active.label}
            </h2>
            <motion.div
              variants={listStagger}
              initial="hidden"
              animate="show"
              className="flex flex-col gap-4"
            >
              {active.sections.map((k) => {
                const s = sectionsByKey[k];
                return (
                  <motion.div key={s.key} variants={listItem}>
                    <Section
                      title={s.title}
                      icon={s.icon}
                      info={s.info}
                      actions={s.actions}
                      defaultOpen={true}
                    >
                      {s.body}
                    </Section>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
