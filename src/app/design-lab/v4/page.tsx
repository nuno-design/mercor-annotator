"use client";

import * as React from "react";
import { ArrowRight, ChevronLeft, Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  mockGolden,
  mockPrompt,
  mockRubric,
  mockTask,
  mockTrajectory,
} from "../_mock";
import {
  CodeBlock,
  Field,
  ScorePicker,
  Severity,
  StatusPill,
} from "../_ui";

const steps = [
  { id: "brief", label: "Brief" },
  { id: "prompt", label: "Prompt" },
  { id: "trajectory", label: "Trajectory" },
  { id: "golden", label: "Golden response" },
  { id: "rubric", label: "Rubric" },
  { id: "review", label: "Review" },
] as const;

type StepId = (typeof steps)[number]["id"];

export default function V4Wizard() {
  const [active, setActive] = React.useState<StepId>("rubric");
  const idx = steps.findIndex((s) => s.id === active);
  const step = steps[idx];
  const isLast = idx === steps.length - 1;

  return (
    <div className="flex h-svh flex-col bg-[oklch(0.985_0_0)] dark:bg-[oklch(0.16_0_0)]">
      {/* TOP BAR */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm">
            <ChevronLeft />
            All tasks
          </Button>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-[13px] font-medium">{mockTask.id}</span>
          <StatusPill tone="orange">Returned for revision</StatusPill>
        </div>
        <Button variant="ghost" size="sm">
          <Save />
          Save and exit
        </Button>
      </header>

      {/* PROGRESS */}
      <div className="border-b border-border bg-background px-5 py-5">
        <div className="mx-auto flex max-w-[820px] flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h1 className="text-[15px] font-medium">{mockTask.name}</h1>
            <span className="text-[12px] text-muted-foreground">
              Step{" "}
              <span className="font-medium text-foreground">{idx + 1}</span>{" "}
              of {steps.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {steps.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className="group flex flex-1 flex-col gap-1.5 text-left"
              >
                <span
                  className={cn(
                    "h-1 rounded-full transition",
                    i < idx
                      ? "bg-emerald-500"
                      : i === idx
                        ? "bg-foreground"
                        : "bg-muted group-hover:bg-muted-foreground/30"
                  )}
                />
                <span
                  className={cn(
                    "text-[11px] transition",
                    i === idx
                      ? "font-medium text-foreground"
                      : i < idx
                        ? "text-muted-foreground"
                        : "text-muted-foreground/60"
                  )}
                >
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* STEP CONTENT */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[680px] flex-col gap-8 px-5 py-12">
          <header className="flex flex-col gap-2">
            <span className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
              {step.label}
            </span>
            <h2 className="text-[26px] leading-[1.2] font-medium tracking-tight">
              {stepTitle(active)}
            </h2>
            <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">
              {stepHelp(active)}
            </p>
          </header>

          <div className="flex flex-col gap-5">
            {active === "brief" && <BriefStep />}
            {active === "prompt" && <PromptStep />}
            {active === "trajectory" && <TrajectoryStep />}
            {active === "golden" && <GoldenStep />}
            {active === "rubric" && <RubricStep />}
            {active === "review" && <ReviewStep />}
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex h-16 max-w-[820px] items-center justify-between px-5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => idx > 0 && setActive(steps[idx - 1].id)}
            className={cn(idx === 0 && "invisible")}
          >
            <ChevronLeft />
            Previous
          </Button>
          <span className="text-[12px] text-muted-foreground">
            Autosaved just now
          </span>
          <Button
            size="default"
            onClick={() => !isLast && setActive(steps[idx + 1].id)}
          >
            {isLast ? "Submit for review" : "Continue"}
            {!isLast && <ArrowRight />}
            <kbd className="ml-1 rounded bg-background/20 px-1 py-px text-[10px] opacity-80">
              ⌘↵
            </kbd>
          </Button>
        </div>
      </footer>
    </div>
  );
}

/* ───────────── steps ───────────── */

function BriefStep() {
  return (
    <p className="text-[14px] leading-[1.7]">{mockTask.notes}</p>
  );
}

function PromptStep() {
  return (
    <>
      <Field label="System">
        <p className="rounded-lg border border-border bg-muted/30 p-4 text-[13.5px] leading-[1.7]">
          {mockPrompt.system}
        </p>
      </Field>
      <Field label="User">
        <p className="rounded-lg border border-border bg-muted/30 p-4 text-[13.5px] leading-[1.7] whitespace-pre-line">
          {mockPrompt.user}
        </p>
      </Field>
      <div className="flex flex-wrap gap-1.5">
        {mockPrompt.attachments.map((a) => (
          <span
            key={a.name}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-[11px]"
          >
            <span className="font-medium">{a.name}</span>
            <span className="text-muted-foreground">{a.size}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function TrajectoryStep() {
  return (
    <ol className="flex flex-col gap-2">
      {mockTrajectory.steps.map((s, i) => (
        <li
          key={i}
          className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center gap-2">
            <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium">
              {i + 1}
            </span>
            <span className="text-[14px] font-medium">{s.title}</span>
          </div>
          <p className="text-[12.5px] leading-[1.7] whitespace-pre-line text-muted-foreground">
            {s.body}
          </p>
        </li>
      ))}
    </ol>
  );
}

function GoldenStep() {
  return (
    <>
      <CodeBlock>{mockGolden.body}</CodeBlock>
      <Field label="Reasoning">
        <textarea
          defaultValue={mockGolden.reasoning}
          className="min-h-[120px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
        />
      </Field>
    </>
  );
}

function RubricStep() {
  return (
    <>
      <ol className="flex flex-col gap-3">
        {mockRubric.map((r, i) => (
          <li
            key={r.id}
            className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <h3 className="text-[14px] font-medium">
                  <span className="mr-2 text-muted-foreground">R{i + 1}</span>
                  {r.label}
                </h3>
                <div className="flex items-center gap-2">
                  <Severity level={r.severity} />
                  <span className="text-[11px] text-muted-foreground">
                    Weight {r.weight.toFixed(2)}
                  </span>
                </div>
              </div>
              <ScorePicker current={r.score} />
            </div>
            {r.note && (
              <p className="border-t border-border pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                {r.note}
              </p>
            )}
          </li>
        ))}
      </ol>
      <Button variant="outline" size="sm" className="self-start">
        <Plus />
        Add rubric item
      </Button>
    </>
  );
}

function ReviewStep() {
  return (
    <>
      <Field label="Summary">
        <textarea
          placeholder="What changed since the last submission, and what should the next reviewer focus on?"
          className="min-h-[180px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
        />
      </Field>
      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <span className="text-[12px] font-medium">Final decision</span>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Choose how to resolve this task.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <Button>Pass and submit</Button>
          <Button variant="outline">Return for revision</Button>
        </div>
      </div>
    </>
  );
}

/* ───────────── copy ───────────── */

function stepTitle(id: StepId) {
  return {
    brief: "Read the brief",
    prompt: "Review the prompt",
    trajectory: "Walk through the trajectory",
    golden: "Compose the golden response",
    rubric: "Score the rubric",
    review: "Resolve and submit",
  }[id];
}

function stepHelp(id: StepId) {
  return {
    brief: "A short refresher on what this task is asking for and why.",
    prompt: "Confirm the system and user prompts match the task expectation.",
    trajectory: "Step through what the model did. Note where it went well or off-track.",
    golden: "Write the response the model should have produced.",
    rubric: "Walk through each criterion. Pass, fail, or skip.",
    review: "Summarise your decision and submit it.",
  }[id];
}
