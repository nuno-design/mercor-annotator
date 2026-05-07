"use client";

import { motion } from "motion/react";

import { Section } from "@/components/section";

import { listItem, listStagger } from "./motion-variants";
import { sections } from "./sections";

export function BaselineLayout() {
  return (
    <div className="flex-1 overflow-auto bg-background px-3 pt-6 pb-4">
      <motion.div
        variants={listStagger}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[800px] flex-col gap-1.5"
      >
        {sections.map((s, i) => (
          <motion.div key={s.key} variants={listItem}>
            <Section
              title={s.title}
              icon={s.icon}
              info={s.info}
              actions={s.actions}
              defaultOpen={i === 0}
            >
              {s.body}
            </Section>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
