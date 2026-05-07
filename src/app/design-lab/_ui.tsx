import { Check, Minus, X } from "lucide-react";

import { cn } from "@/lib/utils";

export function StatusPill({
  tone,
  children,
}: {
  tone: "orange" | "emerald" | "muted";
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
        tone === "orange" &&
          "bg-orange-500/10 text-orange-700 dark:text-orange-400",
        tone === "emerald" &&
          "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        tone === "muted" && "bg-muted text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          tone === "orange" && "bg-orange-500",
          tone === "emerald" && "bg-emerald-500",
          tone === "muted" && "bg-muted-foreground/60"
        )}
      />
      {children}
    </span>
  );
}

export function Severity({
  level,
}: {
  level: "required" | "important" | "nice";
}) {
  const label =
    level === "required"
      ? "Required"
      : level === "important"
        ? "Important"
        : "Nice to have";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        level === "required" &&
          "bg-red-500/10 text-red-700 dark:text-red-400",
        level === "important" &&
          "bg-amber-500/10 text-amber-700 dark:text-amber-400",
        level === "nice" && "bg-muted text-muted-foreground"
      )}
    >
      {label}
    </span>
  );
}

export function ScoreBadge({
  score,
}: {
  score: "pass" | "fail" | "skip";
}) {
  if (score === "pass")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
        <Check className="size-3" />
        Pass
      </span>
    );
  if (score === "fail")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:text-red-400">
        <X className="size-3" />
        Fail
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      <Minus className="size-3" />
      Not scored
    </span>
  );
}

export function ScorePicker({
  current,
  onChange,
}: {
  current: "pass" | "fail" | "skip";
  onChange?: (s: "pass" | "fail" | "skip") => void;
}) {
  return (
    <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5">
      {(
        [
          { id: "pass" as const, label: "Pass" },
          { id: "fail" as const, label: "Fail" },
          { id: "skip" as const, label: "Skip" },
        ]
      ).map((s) => (
        <button
          key={s.id}
          onClick={() => onChange?.(s.id)}
          className={cn(
            "rounded px-2 py-0.5 text-[11px] font-medium transition",
            current === s.id
              ? s.id === "pass"
                ? "bg-emerald-500 text-white"
                : s.id === "fail"
                  ? "bg-red-500 text-white"
                  : "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-[12px] font-medium">{label}</label>
        {hint && (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="overflow-auto rounded-lg border border-border bg-muted/30 p-4 font-mono text-[12px] leading-[1.7]">
      {children}
    </pre>
  );
}

export function SectionTitle({
  num,
  title,
  subtitle,
  right,
}: {
  num?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div className="flex items-baseline gap-3">
        {num && (
          <span className="text-[12px] tabular-nums text-muted-foreground">
            {num}
          </span>
        )}
        <div className="flex flex-col gap-0.5">
          <h2 className="text-[18px] font-medium tracking-tight">{title}</h2>
          {subtitle && (
            <p className="text-[12px] text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {right}
    </div>
  );
}
