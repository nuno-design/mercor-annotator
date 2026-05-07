"use client";

import * as React from "react";
import { Check, ChevronLeft, MoreHorizontal, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

const checklist = [
  { id: "prompt", label: "Prompt", done: true },
  { id: "trajectory", label: "Trajectory", done: true },
  { id: "golden", label: "Golden response", done: true },
  { id: "rubric", label: "Rubric", done: false },
  { id: "review", label: "Review", done: false },
];

export default function V2WithRail() {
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
          <span className="text-muted-foreground/50">/</span>
          <span className="text-[13px] font-medium">{mockTask.id}</span>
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

      <div className="grid flex-1 grid-cols-[1fr_300px] overflow-hidden">
        {/* MAIN */}
        <div className="overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[680px] flex-col gap-12 px-8 py-12">
            <header className="flex flex-col gap-3">
              <StatusPill tone="orange">Returned for revision</StatusPill>
              <h1 className="text-[26px] leading-[1.2] font-medium tracking-tight">
                {mockTask.name}
              </h1>
              <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">
                {mockTask.notes}
              </p>
            </header>

            <Divider />

            <section className="flex flex-col gap-5">
              <SectionTitle title="Prompt" />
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

            <Divider />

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

            <Divider />

            <section className="flex flex-col gap-5">
              <SectionTitle title="Golden response" />
              <CodeBlock>{mockGolden.body}</CodeBlock>
              <Field label="Reasoning">
                <textarea
                  defaultValue={mockGolden.reasoning}
                  className="min-h-[120px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
                />
              </Field>
            </section>

            <Divider />

            <section className="flex flex-col gap-5">
              <SectionTitle
                title="Rubric"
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

            <section className="flex flex-col gap-5">
              <SectionTitle title="Review" />
              <Field label="Summary">
                <textarea
                  placeholder="Bounded-memory contract is now satisfied. R4 is borderline — flagged but not failing the task."
                  className="min-h-[160px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
                />
              </Field>
              <div className="flex items-center gap-2">
                <Button>Pass and submit</Button>
                <Button variant="outline">Return for revision</Button>
              </div>
            </section>
          </div>
        </div>

        {/* RIGHT RAIL */}
        <aside className="overflow-y-auto border-l border-border bg-[oklch(0.985_0_0)] dark:bg-[oklch(0.18_0_0)]">
          <div className="flex flex-col">
            <RailSection title="Progress">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-medium tabular-nums">3</span>
                <span className="text-[13px] text-muted-foreground">
                  of 5 sections
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[60%] rounded-full bg-foreground" />
              </div>
              <ul className="mt-3 flex flex-col">
                {checklist.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center gap-2.5 py-1.5 text-[13px]"
                  >
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border",
                        c.done
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-border bg-background"
                      )}
                    >
                      {c.done && <Check className="size-2.5" />}
                    </span>
                    <span
                      className={cn(
                        c.done && "text-muted-foreground line-through"
                      )}
                    >
                      {c.label}
                    </span>
                  </li>
                ))}
              </ul>
            </RailSection>

            <RailSection title="Task">
              <RailRow k="Status" v={<StatusPill tone="orange">Returned</StatusPill>} />
              <RailRow k="ID" v={mockTask.id} />
              <RailRow k="Project" v={mockTask.project} />
              <RailRow k="Queue" v={mockTask.queue} />
              <RailRow k="Reviewer" v={mockTask.reviewer.name} />
              <RailRow k="Time on task" v="1h 47m / 3h" />
            </RailSection>

            <RailSection title="Activity" last>
              <ol className="flex flex-col gap-3">
                {mockHistory.map((h, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground/40" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[13px] font-medium">{h.event}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {h.actor} &middot; {h.at}
                      </span>
                      {h.detail && (
                        <span className="text-[12px] text-muted-foreground">
                          {h.detail}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </RailSection>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-px w-full bg-border" />;
}

function RailSection({
  title,
  children,
  last,
}: {
  title: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-3 px-5 py-5",
        !last && "border-b border-border"
      )}
    >
      <span className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
        {title}
      </span>
      {children}
    </section>
  );
}

function RailRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right">{v}</span>
    </div>
  );
}
