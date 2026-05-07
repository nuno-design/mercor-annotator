"use client";

import { ChevronDown, Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import * as React from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function Section({
  title,
  icon,
  info,
  actions,
  children,
  defaultOpen = true,
  className,
}: {
  title: string;
  icon?: React.ReactNode;
  info?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const toggle = () => setOpen((o) => !o);

  return (
    <section
      className={cn(
        "flex flex-col rounded-lg border bg-muted transition-colors",
        className
      )}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn(
          "flex h-10 w-full cursor-pointer items-center justify-between rounded-lg border-b border-transparent px-3 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50",
          open && children && "rounded-b-none border-border"
        )}
      >
        <div className="flex items-center gap-2.5 [&>svg]:size-4 [&>svg]:text-foreground">
          {icon}
          <div className="flex items-center gap-1">
            <h3 className="text-sm font-medium">{title}</h3>
            {info ? (
              <Tooltip>
                <TooltipTrigger
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`About ${title}`}
                  className="inline-flex cursor-default items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <Info className="size-3.5" />
                </TooltipTrigger>
                <TooltipContent>{info}</TooltipContent>
              </Tooltip>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {open && actions ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5"
            >
              {actions}
            </div>
          ) : null}
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
            className="flex"
          >
            <ChevronDown className="size-4 text-muted-foreground" />
          </motion.span>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && children ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.4, ease: [0.32, 0.72, 0, 1] },
              opacity: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{ overflow: "hidden" }}
          >
            <div className="p-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
