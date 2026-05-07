"use client";

import { Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { listItem, listStagger } from "./motion-variants";
import { sections } from "./sections";

export function HorizontalLayout() {
  const [activeKey, setActiveKey] = React.useState<string>(sections[0].key);
  const active = sections.find((s) => s.key === activeKey) ?? sections[0];

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="border-b bg-background">
        <motion.nav
          variants={listStagger}
          initial="hidden"
          animate="show"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {sections.map((s) => {
            const isActive = activeKey === s.key;
            return (
              <motion.button
                variants={listItem}
                key={s.key}
                type="button"
                onClick={() => setActiveKey(s.key)}
                className={cn(
                  "relative flex shrink-0 items-center gap-2 px-3 py-3 text-xs transition-colors",
                  isActive
                    ? "font-medium text-primary"
                    : "text-muted-foreground hover:text-foreground",
                  "[&>span:first-child>svg]:size-3.5",
                  isActive && "[&>span:first-child>svg]:text-primary"
                )}
              >
                <span className="flex shrink-0 items-center">{s.icon}</span>
                <span className="truncate">{s.title}</span>
                {isActive ? (
                  <motion.span
                    layoutId="horizontal-tab-underline"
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
            key={active.key}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-full w-full flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <h2 className="text-xl font-medium tracking-tight">
                  {active.title}
                </h2>
                {active.info ? (
                  <Tooltip>
                    <TooltipTrigger
                      aria-label={`About ${active.title}`}
                      className="inline-flex translate-y-[3px] cursor-default items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <Info className="size-4" />
                    </TooltipTrigger>
                    <TooltipContent>{active.info}</TooltipContent>
                  </Tooltip>
                ) : null}
              </div>
              {active.actions ? (
                <div className="flex items-center gap-1.5">{active.actions}</div>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col">{active.body}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
