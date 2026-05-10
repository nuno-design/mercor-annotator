"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-xs leading-none font-medium whitespace-nowrap shadow-xs transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "relative isolate overflow-hidden bg-primary text-primary-foreground before:pointer-events-none before:absolute before:inset-y-0 before:inset-x-[-50%] before:-z-10 before:content-[''] before:bg-[radial-gradient(ellipse_at_53%_calc(140%_+_var(--sun-ay,_0%)),var(--color-yellow-100)_0%,var(--color-yellow-200)_8%,var(--color-orange-200)_18%,var(--color-rose-300)_30%,var(--color-violet-400)_45%,var(--primary)_65%)] before:translate-x-[var(--sun-tx,_0px)] before:translate-y-1/2 before:opacity-0 before:will-change-[opacity,transform,background-position] before:[transition:opacity_800ms_ease-in-out,transform_1000ms_ease-in-out,filter_180ms_ease-out,scale_300ms_ease-out] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-indigo-500 after:ring-inset after:content-[''] hover:before:translate-y-0 hover:before:opacity-100 active:before:[animation:sun-pulse_1300ms_infinite_ease-in-out] [a]:hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "shadow-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "shadow-none text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  onMouseMove,
  onMouseLeave,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const trackSun = variant === "default"
  const handleMouseMove = React.useCallback<NonNullable<ButtonPrimitive.Props["onMouseMove"]>>(
    (e) => {
      if (trackSun) {
        const rect = e.currentTarget.getBoundingClientRect()
        const ratioX = (e.clientX - rect.left) / rect.width
        const ratioY = (e.clientY - rect.top) / rect.height
        const offsetX = (ratioX - 0.5) * rect.width * 0.8
        const anchorY = (ratioY - 0.5) * 12
        e.currentTarget.style.setProperty("--sun-tx", `${offsetX}px`)
        e.currentTarget.style.setProperty("--sun-ay", `${anchorY}%`)
      }
      onMouseMove?.(e)
    },
    [trackSun, onMouseMove]
  )
  const handleMouseLeave = React.useCallback<NonNullable<ButtonPrimitive.Props["onMouseLeave"]>>(
    (e) => {
      if (trackSun) {
        e.currentTarget.style.setProperty("--sun-tx", "0px")
        e.currentTarget.style.setProperty("--sun-ay", "0%")
      }
      onMouseLeave?.(e)
    },
    [trackSun, onMouseLeave]
  )
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    />
  )
}

export { Button, buttonVariants }
