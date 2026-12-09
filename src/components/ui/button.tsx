"use client"

import { useCallback } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { mergeProps } from "@base-ui/react/merge-props"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { useMagnetic } from "@/components/glass/magnetic"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,opacity,box-shadow] duration-160 ease-out-strong outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "glass-surface glass-tinted",
        outline: "glass-surface",
        secondary: "glass-surface",
        // Sits on glass of its own, so it only shows up under the cursor.
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive: "glass-surface text-destructive",
        link: "text-primary decoration-1 underline-offset-3 hover:underline",
        eink: "glass-surface",
      },
      size: {
        default:
          "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-2.5 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-9",
        "icon-xs":
          "size-6 in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const PRESS = { grow: 1.06, pull: 0.1 }

function Button({
  className,
  variant = "default",
  size = "default",
  ref,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const { ref: magnet, held, handlers } = useMagnetic<HTMLButtonElement>(PRESS)
  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      magnet.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [magnet, ref]
  )

  return (
    <ButtonPrimitive
      ref={setRef}
      data-slot="button"
      data-held={held || undefined}
      className={cn(
        buttonVariants({ variant, size, className }),
        variant !== "link" && "magnetic"
      )}
      {...mergeProps<"button">(
        variant === "link" ? {} : (handlers as object),
        props as React.ComponentProps<"button">
      )}
    />
  )
}

export { Button, buttonVariants }
