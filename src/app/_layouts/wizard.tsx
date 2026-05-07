"use client";

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";

import { listItem, listStagger } from "./motion-variants";
import { phaseGroups } from "./phase-groups";
import { sectionsByKey } from "./sections";

export function WizardLayout() {
  const [stepIndex, setStepIndex] = React.useState(0);
  const step = phaseGroups[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === phaseGroups.length - 1;
  const nextStep = phaseGroups[stepIndex + 1];

  const goTo = (i: number) => setStepIndex(i);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="flex-1 overflow-y-auto px-6 pt-10 pb-6">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-6"
            >
              <header className="flex flex-col gap-1.5">
                <h2 className="text-xl font-medium">
                  {step.label}
                </h2>
              </header>
              <motion.div
                variants={listStagger}
                initial="hidden"
                animate="show"
                className="flex flex-col gap-3"
              >
                {step.sections.map((k) => {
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

      <div className="flex h-12 items-center border-t bg-background px-6">
        <div className="relative mx-auto flex w-full max-w-[760px] items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => !isFirst && goTo(stepIndex - 1)}
            disabled={isFirst}
          >
            <ArrowLeft />
            Back
          </Button>

          <div
            className="-translate-x-1/2 absolute left-1/2 flex items-center gap-2"
            role="tablist"
            aria-label="Wizard steps"
          >
            {phaseGroups.map((g, i) => {
              const isActive = i === stepIndex;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={g.label}
                  onClick={() => goTo(i)}
                  className="group relative flex h-3 cursor-pointer items-center justify-center"
                >
                  <motion.span
                    animate={{
                      width: isActive ? 16 : 6,
                      backgroundColor: isActive
                        ? "var(--primary)"
                        : "color-mix(in oklab, var(--muted-foreground) 30%, transparent)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: 35,
                    }}
                    className="block h-1.5 rounded-full group-hover:bg-muted-foreground/50"
                  />
                </button>
              );
            })}
          </div>

          <Button
            size="sm"
            onClick={() => !isLast && goTo(stepIndex + 1)}
          >
            {isLast ? (
              <>
                <CheckCircle2 />
                Submit
              </>
            ) : (
              <>
                {nextStep.label}
                <ArrowRight />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
