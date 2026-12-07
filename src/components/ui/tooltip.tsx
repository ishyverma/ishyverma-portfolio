import { cn } from "@/lib/utils"

/** CSS only. The trigger needs its own accessible name. */
function Tooltip({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="tooltip"
      className={cn("group/tooltip relative inline-flex", className)}
      {...props}
    />
  )
}

function TooltipTrigger({ render }: { render: React.ReactElement }) {
  return render
}

function TooltipContent({
  className,
  side = "top",
  ...props
}: React.ComponentProps<"span"> & { side?: "top" | "bottom" }) {
  return (
    <span
      data-slot="tooltip-content"
      className={cn(
        "pointer-events-none invisible absolute left-1/2 z-50 w-max max-w-xs -translate-x-1/2 scale-97 rounded-lg bg-foreground px-3 py-1.5 text-sm text-background opacity-0",
        "transition-[opacity,scale,visibility] duration-125 ease-out-strong group-hover/tooltip:visible group-hover/tooltip:scale-100 group-hover/tooltip:opacity-100 group-hover/tooltip:delay-200 group-has-focus-visible/tooltip:visible group-has-focus-visible/tooltip:scale-100 group-has-focus-visible/tooltip:opacity-100",
        side === "top"
          ? "bottom-full mb-2 origin-bottom"
          : "top-full mt-2 origin-top",
        className
      )}
      aria-hidden
      {...props}
    />
  )
}

export { Tooltip, TooltipContent, TooltipTrigger }
