import { CheckCircle2, ChevronRight, Save, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { LayoutKey } from "./layout-keys";

export function BreadcrumbBar({ layout }: { layout: LayoutKey }) {
  const isWizard = layout === "wizard";

  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b bg-background px-3">
      <nav className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>All Tasks</span>
        <ChevronRight className="size-3" />
        <span>Project Bamboo</span>
        <ChevronRight className="size-3" />
        <span className="font-medium text-foreground">task73561</span>
      </nav>
      <div className="flex items-center gap-1.5">
        <Button size="sm" variant="outline">
          <Undo2 />
          Remove from Queue
        </Button>
        {isWizard ? (
          <Button size="sm" variant="outline">
            <Save />
            Save as Draft
          </Button>
        ) : (
          <Button size="sm">
            <CheckCircle2 />
            Submit for Review
          </Button>
        )}
      </div>
    </div>
  );
}
