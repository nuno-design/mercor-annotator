"use client";

import * as React from "react";
import { ChevronLeft, MoreHorizontal, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  mockGolden,
  mockHistory,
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

export default function V1SingleColumn() {
  return (
    <div className="flex h-svh flex-col bg-background">
      {/* TOP BAR */}
      <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/95 px-5 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm">
            <ChevronLeft />
            All tasks
          </Button>
          <span className="text-muted-foreground/50">/</span>
          <span className="text-[13px] text-muted-foreground">
            {mockTask.project}
          </span>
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

      {/* DOC */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-12 px-6 py-12">
          {/* TITLE */}
          <header className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-muted-foreground">
                {mockTask.id}
              </span>
              <StatusPill tone="orange">Returned for revision</StatusPill>
            </div>
            <h1 className="text-[28px] leading-[1.2] font-medium tracking-tight">
              {mockTask.name}
            </h1>
            <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">
              {mockTask.notes}
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1.5 border-t border-border pt-4 text-[13px] sm:grid-cols-4">
              <Meta label="Reviewer" value={mockTask.reviewer.name} />
              <Meta label="Claimed" value="Yesterday, 5:30pm" />
              <Meta label="Time on task" value="1h 47m" />
              <Meta label="Estimate" value="~3h" />
            </dl>
          </header>

          <Divider />

          {/* PROMPT */}
          <section className="flex flex-col gap-5">
            <SectionTitle
              num="01"
              title="Prompt"
              subtitle="What we asked the model to do."
            />
            <Field label="System">
              <p className="rounded-lg border border-border bg-muted/30 p-4 text-[13.5px] leading-[1.7] text-foreground/90">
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

          <Divider />

          {/* TRAJECTORY */}
          <section className="flex flex-col gap-5">
            <SectionTitle
              num="02"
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
                    <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[11px] font-medium tabular-nums">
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

          <Divider />

          {/* GOLDEN */}
          <section className="flex flex-col gap-5">
            <SectionTitle
              num="03"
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

          <Divider />

          {/* RUBRIC */}
          <section className="flex flex-col gap-5">
            <SectionTitle
              num="04"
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
                        <span className="mr-2 text-muted-foreground">
                          R{i + 1}
                        </span>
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

          <Divider />

          {/* REVIEW */}
          <section className="flex flex-col gap-5">
            <SectionTitle
              num="05"
              title="Review"
              subtitle="Summarise your decision. This becomes the audit trail."
            />
            <Field label="Summary">
              <textarea
                placeholder="What changed since the last submission, and what should the next reviewer focus on?"
                className="min-h-[160px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
              />
            </Field>
            <div className="flex items-center justify-between border-t border-border pt-5">
              <div className="text-[12px] text-muted-foreground">
                Last edited just now &middot; autosaved
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  Return for revision
                </Button>
                <Button size="sm">Pass and submit</Button>
              </div>
            </div>
          </section>

          {/* HISTORY footer */}
          <section className="flex flex-col gap-3 border-t border-border pt-6">
            <span className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
              History
            </span>
            <ol className="flex flex-col gap-2.5">
              {mockHistory.map((h, i) => (
                <li key={i} className="flex items-baseline gap-3 text-[13px]">
                  <span className="size-1.5 shrink-0 translate-y-1.5 rounded-full bg-muted-foreground/40" />
                  <span className="font-medium">{h.event}</span>
                  <span className="text-muted-foreground">
                    by {h.actor} &middot; {h.at}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-px w-full bg-border" />;
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-[13px] font-medium">{value}</dd>
    </div>
  );
}

