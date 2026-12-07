"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { useHotkeys } from "react-hotkeys-hook"

import { trackEvent } from "@/lib/events"
import type { DocPreview } from "@/features/doc/types/document"

import { SearchIcon } from "./icons"
import { Button } from "./ui/button"
import { Kbd, KbdGroup } from "./ui/kbd"

const loadDialog = () => import("./command-menu-dialog")
const CommandMenuDialog = dynamic(loadDialog, { ssr: false })

/** Only the trigger ships with the page; the dialog loads when it is wanted. */
export function CommandMenu({
  docs,
  enabledHotkeys = false,
}: {
  docs: DocPreview[]
  enabledHotkeys?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [wanted, setWanted] = useState(false)

  const show = (method: string) => {
    setWanted(true)
    setOpen(true)
    trackEvent({ name: "open_command_menu", properties: { method } })
  }

  useHotkeys(
    "mod+k, slash",
    (event) => {
      event.preventDefault()
      if (open) setOpen(false)
      else show("keyboard")
    },
    { enabled: enabledHotkeys }
  )

  return (
    <>
      <CommandMenuTrigger
        onClick={() => show("click")}
        onPointerEnter={() => void loadDialog()}
        onFocus={() => void loadDialog()}
      />
      {wanted && (
        <CommandMenuDialog docs={docs} open={open} onOpenChange={setOpen} />
      )}
    </>
  )
}

function CommandMenuTrigger({ ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="command-menu-trigger"
      className="gap-1.5 border-none px-1.5 text-muted-foreground will-change-[scale] select-none"
      variant="ghost"
      size="sm"
      {...props}
    >
      <SearchIcon />

      <span className="font-sans text-sm/4 font-medium sm:sr-only">
        Search…
      </span>

      {/* Tablets rarely have a keyboard, and the header has no room for the
      hint until md. */}
      <KbdGroup className="hidden gap-0.75 md:in-[.os-macos_&]:flex">
        <Kbd className="w-5 min-w-auto">⌘</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>

      <KbdGroup className="hidden gap-0.75 md:not-[.os-macos_&]:flex">
        <Kbd>Ctrl</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>
    </Button>
  )
}
