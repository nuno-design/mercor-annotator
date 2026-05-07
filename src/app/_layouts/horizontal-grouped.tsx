"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";
import { cn } from "@/lib/utils";

import { listItem, listStagger } from "./motion-variants";
import { phaseGroups } from "./phase-groups";
import { sectionsByKey } from "./sections";

export function HorizontalGroupedLayout() {
  const [activeId, setActiveId] = React.useState<string>(phaseGroups[0].id);
  const active =
    phaseGroups.find((g) => g.id === activeId) ?? phaseGroups[0];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b bg-background">
        <motion.nav
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex items-center gap-1 overflow-x-auto"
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
                  "relative flex shrink-0 items-center gap-2 px-3 py-3 text-xs transition-colors",
                  isActive
                    ? "font-medium text-primary"
                    : "text-muted-foreground hover:text-foreground",
                  "[&>span:first-child>svg]:size-3.5",
                  isActive && "[&>span:first-child>svg]:text-primary"
                )}
              >
                <span className="flex shrink-0 items-center">{g.icon}</span>
                <span className="truncate">{g.label}</span>
                {isActive ? (
                  <motion.span
                    layoutId="horizontal-grouped-tab-underline"
                    className="absolute inset-x-2 bottom-0 h-[1.5px] rounded-full bg-primary"
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 35,
                    }}
                  />
                ) : null}
              </motion.button>
            );
          })}
        </motion.nav>
      </div>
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
              className="flex flex-col gap-3"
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
