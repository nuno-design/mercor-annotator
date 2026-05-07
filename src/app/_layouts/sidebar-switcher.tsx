"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { layoutOptions, type LayoutKey } from "./layout-keys";

const validKeys = new Set<string>(layoutOptions.map((o) => o.key));

export function AnnotatorDesignSwitcher() {
  const searchParams = useSearchParams();
  const raw = searchParams.get("layout");
  const current: LayoutKey =
    raw && validKeys.has(raw) ? (raw as LayoutKey) : "baseline";
  const active =
    layoutOptions.find((o) => o.key === current) ?? layoutOptions[0];

  return (
    <div className="flex flex-col">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="flex h-7 cursor-pointer items-center justify-between gap-2 rounded-md border bg-background px-2.5 text-xs font-medium shadow-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="truncate">({active.letter}) {active.label}</span>
              <ChevronDown className="size-3 shrink-0 text-muted-foreground/70" />
            </button>
          }
        />
        <DropdownMenuContent
          side="bottom"
          align="start"
          sideOffset={6}
          className="border-border shadow-xl"
        >
          <div className="px-2 py-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Annotator Form Design
          </div>
          <DropdownMenuSeparator />
          <div className="flex flex-col gap-0.5">
          {layoutOptions.map((opt) => {
            const isCurrent = opt.key === current;
            return (
              <DropdownMenuItem
                key={opt.key}
                render={
                  <Link
                    href={
                      opt.key === "baseline" ? "/" : `/?layout=${opt.key}`
                    }
                  />
                }
                className={cn(
                  "flex w-full items-center gap-1 px-2 py-1.5 text-xs",
                  isCurrent && "bg-indigo-50 text-primary focus:bg-indigo-50 focus:text-primary"
                )}
              >
                <span className="font-medium">({opt.letter}) {opt.label}</span>
                {isCurrent ? (
                  <Check
                    className="ml-auto size-3.5 text-primary"
                    strokeWidth={3}
                  />
                ) : null}
              </DropdownMenuItem>
            );
          })}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
