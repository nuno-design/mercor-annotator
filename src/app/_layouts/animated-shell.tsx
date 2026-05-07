"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { BaselineLayout } from "./baseline";
import { HorizontalLayout } from "./horizontal";
import { HorizontalGroupedLayout } from "./horizontal-grouped";
import { IdeLayout } from "./ide";
import type { LayoutKey } from "./layout-keys";
import { OutlineLayout } from "./outline";
import { OutlineGroupedLayout } from "./outline-grouped";
import { SplitLayout } from "./split";
import { WizardLayout } from "./wizard";

const layouts: Record<LayoutKey, React.ComponentType> = {
  baseline: BaselineLayout,
  outline: OutlineLayout,
  "outline-grouped": OutlineGroupedLayout,
  horizontal: HorizontalLayout,
  "horizontal-grouped": HorizontalGroupedLayout,
  split: SplitLayout,
  ide: IdeLayout,
  wizard: WizardLayout,
};

export function AnimatedShell({ layoutKey }: { layoutKey: LayoutKey }) {
  const Variant = layouts[layoutKey];

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={layoutKey}
          initial={{ opacity: 0, scale: 0.992, filter: "blur(2px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.996, filter: "blur(1px)" }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <Variant />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
