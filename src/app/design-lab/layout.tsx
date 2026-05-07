import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

export default function DesignLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-svh w-full bg-background">
      <Link
        href="/design-lab"
        className={cn(
          "fixed bottom-3 left-3 z-50 flex items-center gap-1.5 rounded-full",
          "border border-border bg-background/80 px-2.5 py-1 text-[11px] font-medium",
          "text-muted-foreground shadow-sm backdrop-blur-md transition",
          "hover:bg-background hover:text-foreground"
        )}
      >
        <ArrowLeft className="size-3" />
        Lab
      </Link>
      {children}
    </div>
  );
}
