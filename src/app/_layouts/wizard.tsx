"use client";

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";

import { phaseGroups } from "./phase-groups";
import { sectionsByKey } from "./sections";

export function WizardLayout() {
  const [[stepIndex, direction], setStep] = React.useState<[number, number]>([
    0,
    0,
  ]);
  const step = phaseGroups[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === phaseGroups.length - 1;
  const nextStep = phaseGroups[stepIndex + 1];

  const goTo = (i: number) =>
    setStep(([prev]) => [i, i > prev ? 1 : i < prev ? -1 : 0]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="flex-1 overflow-y-auto px-6 pt-10 pb-6">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: direction * 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-6"
            >
              <header className="flex flex-col gap-1.5">
                <h2 className="text-xl font-medium tracking-tight">
                  {step.label}
                </h2>
              </header>
              <div className="flex flex-col gap-3">
                {step.sections.map((k) => {
                  const s = sectionsByKey[k];
                  return (
                    <Section
                      key={s.key}
                      title={s.title}
                      icon={s.icon}
                      info={s.info}
                      actions={s.actions}
                      defaultOpen={true}
                    >
                      {s.body}
                    </Section>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex h-12 items-center border-t bg-background px-6">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between">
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
            className="flex items-center gap-2"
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
                  className="relative flex h-3 items-center justify-center"
                >
                  <span
                    className={
                      isActive
                        ? "size-1.5 rounded-full bg-transparent"
                        : "size-1.5 rounded-full bg-muted-foreground/30 transition-colors hover:bg-muted-foreground/50"
                    }
                  />
                  {isActive ? (
                    <motion.span
                      layoutId="wizard-dot-active"
                      className="absolute inset-y-[3px] h-1.5 w-4 rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 35,
                      }}
                    />
                  ) : null}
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
