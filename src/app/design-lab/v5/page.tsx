"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  MoreHorizontal,
  Plus,
} from "lucide-react";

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
  ScoreBadge,
  ScorePicker,
  Severity,
  StatusPill,
} from "../_ui";

type CardId = "prompt" | "trajectory" | "golden" | "rubric" | "review";

export default function V5CardStack() {
  const [openCards, setOpenCards] = React.useState<Record<CardId, boolean>>({
    prompt: false,
    trajectory: false,
    golden: true,
    rubric: true,
    review: false,
  });
  const toggle = (id: CardId) =>
    setOpenCards((o) => ({ ...o, [id]: !o[id] }));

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

      {/* BODY */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 px-5 py-10">
          {/* TITLE */}
          <header className="flex flex-col gap-3">
            <StatusPill tone="orange">Returned for revision</StatusPill>
            <h1 className="text-[26px] leading-[1.2] font-medium tracking-tight">
              {mockTask.name}
            </h1>
            <p className="max-w-[60ch] text-[14px] leading-relaxed text-muted-foreground">
              {mockTask.notes}
            </p>
            <div className="flex items-center gap-4 text-[12px] text-muted-foreground">
              <span>
                <span className="font-medium text-foreground">3</span> of 5
                sections complete
              </span>
              <span aria-hidden>·</span>
              <span>
                <span className="font-medium text-foreground">1h 47m</span>{" "}
                on this task
              </span>
              <span aria-hidden>·</span>
              <span>Reviewer {mockTask.reviewer.name}</span>
            </div>
          </header>

          <div className="flex flex-col gap-2.5">
            <Card
              id="prompt"
              title="Prompt"
              summary="System + user message, 2 attachments"
              status="reviewed"
              open={openCards.prompt}
              onToggle={() => toggle("prompt")}
            >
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
            </Card>

            <Card
              id="trajectory"
              title="Trajectory"
              summary={`${mockTrajectory.steps.length} steps · ${(mockTrajectory.durationMs / 1000).toFixed(1)}s`}
              status="reviewed"
              open={openCards.trajectory}
              onToggle={() => toggle("trajectory")}
            >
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
            </Card>

            <Card
              id="golden"
              title="Golden response"
              summary="18 lines · saved just now"
              status="reviewed"
              open={openCards.golden}
              onToggle={() => toggle("golden")}
            >
              <CodeBlock>{mockGolden.body}</CodeBlock>
              <Field label="Reasoning">
                <textarea
                  defaultValue={mockGolden.reasoning}
                  className="min-h-[120px] resize-y rounded-lg border border-border bg-background p-4 text-[13.5px] leading-[1.7] outline-none focus:border-foreground/30"
                />
              </Field>
            </Card>

            <Card
              id="rubric"
              title="Rubric"
              summary={
                <>
                  <ScoreBadge score="pass" /> 4 ·{" "}
                  <ScoreBadge score="fail" /> 1 ·{" "}
                  <ScoreBadge score="skip" /> 1
                </>
              }
              meta={
                <span className="text-[12px] text-muted-foreground">
                  Weighted{" "}
                  <span className="font-medium text-foreground">0.85</span>
                </span>
              }
              status="needs-attention"
              open={openCards.rubric}
              onToggle={() => toggle("rubric")}
            >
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
            </Card>

            <Card
              id="review"
              title="Review"
              summary="Not started"
              status="todo"
              open={openCards.review}
              onToggle={() => toggle("review")}
            >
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
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── card ───────────── */

function Card({
  title,
  summary,
  meta,
  status,
  open,
  onToggle,
  children,
}: {
  id: CardId;
  title: string;
  summary?: React.ReactNode;
  meta?: React.ReactNode;
  status: "reviewed" | "needs-attention" | "todo";
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-xl border border-border bg-background">
      <button
        onClick={onToggle}
        className="flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-muted/20"
      >
        <div className="flex items-center gap-3">
          <StatusDot status={status} />
          <h3 className="text-[15px] font-medium">{title}</h3>
          {summary && (
            <span className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
              {summary}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {meta}
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition",
              !open && "-rotate-90"
            )}
          />
        </div>
      </button>
      {open && (
        <div className="flex flex-col gap-5 border-t border-border px-5 py-5">
          {children}
        </div>
      )}
    </section>
  );
}

function StatusDot({
  status,
}: {
  status: "reviewed" | "needs-attention" | "todo";
}) {
  if (status === "reviewed")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500 text-white">
        <Check className="size-3" />
      </span>
    );
  if (status === "needs-attention")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-orange-500/15">
        <span className="size-2 rounded-full bg-orange-500" />
      </span>
    );
  return (
    <span className="flex size-5 items-center justify-center rounded-full border border-dashed border-border bg-background">
      <span className="size-1.5 rounded-full bg-muted-foreground/40" />
    </span>
  );
}
