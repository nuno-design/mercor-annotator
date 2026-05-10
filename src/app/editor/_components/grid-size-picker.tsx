"use client";

import { ChevronDown } from "lucide-react";
import * as React from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const MAX = 4;

export function GridSizePicker({
  rows,
  cols,
  onChange,
}: {
  rows: number;
  cols: number;
  onChange: (rows: number, cols: number) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [hover, setHover] = React.useState<{
    row: number;
    col: number;
  } | null>(null);

  React.useEffect(() => {
    if (!open) setHover(null);
  }, [open]);

  const showRows = hover ? hover.row + 1 : rows;
  const showCols = hover ? hover.col + 1 : cols;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            onClick={(e) => e.stopPropagation()}
            className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium tabular-nums shadow-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {rows} × {cols}
            <ChevronDown className="size-3 shrink-0 text-muted-foreground/70" />
          </button>
        }
      />
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        onClick={(e) => e.stopPropagation()}
        className="w-fit min-w-0 border-border p-2 shadow-xl"
      >
        <div
          role="grid"
          aria-label={`Grid size, ${showRows} × ${showCols}`}
          onMouseLeave={() => setHover(null)}
          className="grid select-none gap-1"
          style={{
            gridTemplateColumns: `repeat(${MAX}, 18px)`,
            gridTemplateRows: `repeat(${MAX}, 18px)`,
          }}
        >
          {Array.from({ length: MAX * MAX }, (_, i) => {
            const row = Math.floor(i / MAX);
            const col = i % MAX;
            const inHover =
              hover != null && row <= hover.row && col <= hover.col;
            const inSelection = !hover && row < rows && col < cols;
            const active = inHover || inSelection;
            return (
              <button
                key={i}
                type="button"
                role="gridcell"
                aria-selected={active}
                aria-label={`${row + 1} rows, ${col + 1} columns`}
                onMouseEnter={() => setHover({ row, col })}
                onFocus={() => setHover({ row, col })}
                onClick={() => {
                  onChange(row + 1, col + 1);
                  setOpen(false);
                }}
                className={cn(
                  "size-[18px] cursor-pointer rounded-[3px] border transition-colors",
                  active
                    ? "border-primary bg-primary/15"
                    : "border-border bg-muted/40 hover:border-primary/40"
                )}
              />
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
