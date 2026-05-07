"use client";

import * as React from "react";
import { Check, ChevronLeft, MoreHorizontal, Plus } from "lucide-react";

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
  SectionTitle,
  Severity,
  StatusPill,
} from "../_ui";

type TabId = "brief" | "prompt" | "trajectory" | "golden" | "rubric" | "review";

type Tab = {
  id: TabId;
  label: string;
  state: "done" | "current" | "todo";
};

const tabs: Tab[] = [
  { id: "brief", label: "Brief", state: "done" },
  { id: "prompt", label: "Prompt", state: "done" },
  { id: "trajectory", label: "Trajectory", state: "done" },
  { id: "golden", label: "Golden response", state: "done" },
  { id: "rubric", label: "Rubric", state: "current" },
  { id: "review", label: "Review", state: "todo" },
];

export default function V3Tabs() {
  const [active, setActive] = React.useState<TabId>("rubric");

  return (
    <div className="flex h-svh flex-col bg-background">
      {/* TOP BAR */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-5">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm">
            <ChevronLeft />
            All tasks
          </Button>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-[13px] text-muted-foreground">
            {mockTask.project}
          </span>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-[13px] font-medium">{mockTask.id}</span>
          <StatusPill tone="orange">Returned for revision</StatusPill>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <MoreHorizontal />
          </Button>
          <Button variant="outline" size="sm">
            Save draft
          </Button>
          <Button size="sm">
            Submit for review
            <kbd className="ml-1 rounded bg-background/20 px-1 py-px text-[10px] opacity-80">
              ⌘↵
            </kbd>
          </Button>
        </div>
      </header>

      {/* TITLE */}
      <div className="border-b border-border bg-background px-5 pt-5 pb-0">
        <div className="mx-auto flex max-w-[820px] flex-col gap-3">
          <h1 className="text-[22px] leading-[1.2] font-medium tracking-tight">
            {mockTask.name}
          </h1>
          <nav className="-mb-px flex items-center gap-1 overflow-x-auto">
            {tabs.map((t) => {
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={cn(
                    "flex items-center gap-2 border-b-2 px-3 py-2.5 text-[13px] transition",
                    isActive
                      ? "border-foreground text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="font-medium">{t.label}</span>
                  <TabBadge state={t.state} />
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto bg-background">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-8 px-5 py-10">
          {active === "brief" && <BriefPanel />}
          {active === "prompt" && <PromptPanel />}
          {active === "trajectory" && <TrajectoryPanel />}
          {active === "golden" && <GoldenPanel />}
          {active === "rubric" && <RubricPanel />}
          {active === "review" && <ReviewPanel />}

          <div className="flex items-center justify-between border-t border-border pt-5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const i = tabs.findIndex((t) => t.id === active);
                if (i > 0) setActive(tabs[i - 1].id);
              }}
            >
              <ChevronLeft />
              {(() => {
                const i = tabs.findIndex((t) => t.id === active);
                return i > 0 ? tabs[i - 1].label : "Previous";
              })()}
            </Button>
            <span className="text-[12px] text-muted-foreground">
              {tabs.findIndex((t) => t.id === active) + 1} of {tabs.length}
            </span>
            <Button
              size="sm"
              onClick={() => {
                const i = tabs.findIndex((t) => t.id === active);
                if (i < tabs.length - 1) setActive(tabs[i + 1].id);
              }}
            >
              {(() => {
                const i = tabs.findIndex((t) => t.id === active);
                return i < tabs.length - 1 ? `Next: ${tabs[i + 1].label}` : "Submit";
              })()}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── tab panels ───────────── */

function BriefPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle title="Brief" subtitle="Context for this task." />
      <p className="text-[14px] leading-[1.7] text-muted-foreground">
        {mockTask.notes}
      </p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-5 text-[13px] sm:grid-cols-4">
        <Meta label="Project" value={mockTask.project} />
        <Meta label="Reviewer" value={mockTask.reviewer.name} />
        <Meta label="Claimed" value="Yesterday, 5:30pm" />
        <Meta label="Estimate" value="~3h" />
      </dl>
    </section>
  );
}

function PromptPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle title="Prompt" subtitle="What we asked the model." />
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
    </section>
  );
}

function TrajectoryPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle
        title="Trajectory"
        subtitle={`${mockTrajectory.steps.length} steps · ${(mockTrajectory.durationMs / 1000).toFixed(1)}s`}
      />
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
    </section>
  );
}

function GoldenPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle
        title="Golden response"
        subtitle="The expected output. This is the source of truth for grading."
      />
      <CodeBlock>{mockGolden.body}</CodeBlock>
      <Field label="Reasoning">
        <textarea
          defaultValue={mockGolden.reasoning}
          className="min-h-[120px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
        />
      </Field>
    </section>
  );
}

function RubricPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle
        title="Rubric"
        subtitle="Score the trajectory criterion by criterion."
        right={
          <span className="text-[13px] text-muted-foreground">
            Weighted{" "}
            <span className="font-medium text-foreground">0.85</span>
          </span>
        }
      />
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
    </section>
  );
}

function ReviewPanel() {
  return (
    <section className="flex flex-col gap-5">
      <SectionTitle
        title="Review"
        subtitle="Summarise your decision. This becomes the audit trail."
      />
      <Field label="Summary">
        <textarea
          placeholder="What changed since the last submission, and what should the next reviewer focus on?"
          className="min-h-[160px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
        />
      </Field>
      <div className="flex items-center gap-2">
        <Button>Pass and submit</Button>
        <Button variant="outline">Return for revision</Button>
      </div>
    </section>
  );
}

/* ───────────── helpers ───────────── */

function TabBadge({ state }: { state: "done" | "current" | "todo" }) {
  if (state === "done")
    return (
      <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white">
        <Check className="size-2.5" />
      </span>
    );
  if (state === "current")
    return <span className="size-1.5 rounded-full bg-orange-500" />;
  return null;
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-[13px] font-medium">{value}</dd>
    </div>
  );
}
