"use client"

import { createContext, useContext, useState } from "react"

import { cn } from "@/lib/utils"
import { Collapsible as CollapsibleRoot } from "@/components/ui/collapsible"

const CollapsibleContext = createContext(false)

function CollapsibleWithContext({
  defaultOpen,
  open: controlledOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof CollapsibleRoot>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false)
  const open = controlledOpen ?? uncontrolledOpen

  return (
    <CollapsibleContext.Provider value={open}>
      <CollapsibleRoot
        open={open}
        onOpenChange={(open, eventDetails) => {
          if (controlledOpen === undefined) {
            setUncontrolledOpen(open)
          }
          onOpenChange?.(open, eventDetails)
        }}
        {...props}
      />
    </CollapsibleContext.Provider>
  )
}

function Chevrons({ paths }: { paths: string[] }) {
  const open = useContext(CollapsibleContext)

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths.map((d) => (
        <path
          key={d}
          className={cn(
            "origin-center transition-transform duration-150 ease-out-strong transform-fill",
            open && "-scale-y-100"
          )}
          d={d}
        />
      ))}
    </svg>
  )
}

function CollapsibleChevronsUpDownIcon() {
  return <Chevrons paths={["M7 15L12 20L17 15", "M7 9L12 4L17 9"]} />
}

function CollapsibleChevronDownIcon() {
  return <Chevrons paths={["M6 9L12 15L18 9"]} />
}

export {
  CollapsibleWithContext as Collapsible,
  CollapsibleChevronDownIcon,
  CollapsibleChevronsUpDownIcon,
}
