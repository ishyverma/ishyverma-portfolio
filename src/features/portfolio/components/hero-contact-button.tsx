"use client"

import { decodeEmail } from "@/utils/string"
import { ArrowUpRightIcon } from "lucide-react"

import { useIsClient } from "@/hooks/use-is-client"

export function HeroContactButton({ emailB64 }: { emailB64: string }) {
  // Keeps the address out of the served HTML.
  const isClient = useIsClient()

  return (
    <a
      // The same 6px around the icon on three sides, and more after the text.
      className="group inline-flex h-12 items-center gap-3 bg-foreground p-1.5 pr-4.5 font-mono text-sm font-semibold tracking-wide text-white uppercase outline-offset-3 outline-foreground transition-transform duration-160 ease-out-strong [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 active:scale-97 dark:text-blue-950"
      href={isClient ? `mailto:${decodeEmail(emailB64)}` : undefined}
    >
      <span className="flex size-9 items-center justify-center bg-primary text-primary-foreground">
        <ArrowUpRightIcon className="size-4.5 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
      Contact me
    </a>
  )
}
