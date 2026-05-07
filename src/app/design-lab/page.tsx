import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const variants = [
  {
    slug: "v1",
    name: "Focused single column",
    layout: "One column",
    pitch:
      "The simplest take. Quiet header, one readable column, sections flow top to bottom. No sidebars, no chrome — just the form.",
    keyMoves: [
      "Lowest cognitive load — one thing at a time, in order",
      "Easy to write long-form responses without competing UI",
      "Familiar shape: read top, finish at bottom, submit",
    ],
  },
  {
    slug: "v2",
    name: "Form + context rail",
    layout: "Two columns",
    pitch:
      "The same readable form, paired with a slim right rail that shows where you are: progress checklist, status, and basic task metadata.",
    keyMoves: [
      "Always know how much is left without scrolling",
      "Status, project, reviewer always visible",
      "Sidebar is informational only — no controls fighting for attention",
    ],
  },
  {
    slug: "v3",
    name: "Sectioned tabs",
    layout: "Tabbed",
    pitch:
      "One section visible at a time. Tabs across the top let you jump between phases. Each phase gets the full canvas.",
    keyMoves: [
      "Big working area for the section you’re on",
      "Easier to leave and come back — you land on the same tab",
      "Tab badges hint at what’s done and what’s left",
    ],
  },
  {
    slug: "v4",
    name: "Guided wizard",
    layout: "Stepper",
    pitch:
      "A guided flow with clear progress. One step at a time, generous space, Previous and Continue at the bottom — like a thoughtful onboarding.",
    keyMoves: [
      "Clear sense of progress for a multi-hour task",
      "Hardest to forget a step — the flow forces order",
      "Easy to pause: you always resume right where you left off",
    ],
  },
  {
    slug: "v5",
    name: "Card stack",
    layout: "Accordion",
    pitch:
      "Every section is a card with a clear summary. Click to expand and edit; collapse when done. Skim the whole task in one screen.",
    keyMoves: [
      "Best at-a-glance view — all sections + statuses on one screen",
      "Non-linear — work whichever section needs attention next",
      "Cards collapse to summaries so finished work stays out of the way",
    ],
  },
];

export default function DesignLabIndex() {
  return (
    <div className="mx-auto flex h-full w-full max-w-[820px] flex-col gap-10 overflow-auto px-6 py-12">
      <header className="flex flex-col gap-2">
        <div className="text-[11px] font-medium tracking-widest text-muted-foreground uppercase">
          Design Lab
        </div>
        <h1 className="text-2xl font-medium tracking-tight">
          Annotator review form — five layouts
        </h1>
        <p className="max-w-[60ch] text-[13px] text-muted-foreground">
          Same task, same content, five different layouts. All take cues from
          Linear &mdash; clean lines, restrained palette, calm hierarchy &mdash;
          and differ only in how the form is organised on the page.
        </p>
      </header>

      <ul className="grid grid-cols-1 gap-2.5">
        {variants.map((v, i) => (
          <li key={v.slug}>
            <Link
              href={`/design-lab/${v.slug}`}
              className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition hover:border-foreground/20 hover:shadow-sm"
            >
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-[12px] tabular-nums text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[15px] font-medium">{v.name}</h2>
                  <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                    {v.layout}
                  </span>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="text-[13px] text-muted-foreground">{v.pitch}</p>
              <ul className="flex flex-col gap-1 pt-1">
                {v.keyMoves.map((m) => (
                  <li
                    key={m}
                    className="flex items-start gap-2 text-[12px] text-muted-foreground"
                  >
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/40" />
                    {m}
                  </li>
                ))}
              </ul>
            </Link>
          </li>
        ))}
      </ul>

      <footer className="border-t border-border pt-5 text-[11px] text-muted-foreground">
        All five render the same fictional task so layouts can be compared
        directly. These routes are temporary and will be removed during cleanup.
      </footer>
    </div>
  );
}
