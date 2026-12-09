"use client"

import type { TOCItemType } from "fumadocs-core/toc"
import { motion, useReducedMotion } from "motion/react"

import { trackEvent } from "@/lib/events"
import { uMiniMapOpenSound } from "@/lib/soundcn/u-mini-map-open"
import { cn } from "@/lib/utils"
import { useSound } from "@/hooks/soundcn/use-sound"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { settle } from "@/components/glass/springs"

import { AnchorProvider, useActiveAnchor, useItems } from "./toc"

export function TOCMinimap({
  items,
  options,
  className,
}: {
  items: TOCItemType[]
  options?: IntersectionObserverInit
  className?: string
}) {
  const [play] = useSound(uMiniMapOpenSound, { volume: 0.3 })

  if (!items.length) {
    return null
  }

  return (
    <AnchorProvider toc={items} options={options}>
      <TOCMinimapContainer className={cn("ml-auto w-18", className)}>
        <HoverCard
          onOpenChange={(open) => {
            if (open) {
              play()
              trackEvent({ name: "toc_minimap_hover" })
            }
          }}
        >
          <HoverCardTrigger
            delay={0.1}
            closeDelay={0.1}
            render={
              <div className="flex max-h-[calc(100dvh-var(--doc-cols-top,0)+(--spacing(-24)))] flex-col gap-3 overflow-hidden py-3 pl-6 opacity-100 transition-opacity duration-200 data-popup-open:opacity-0">
                <Minimap />
              </div>
            }
          />

          <HoverCardContent
            className="w-56 overflow-hidden p-0 duration-200 data-[side=left]:slide-in-from-right-3 data-[side=left]:slide-out-to-right-3 data-open:zoom-in-100 data-closed:zoom-out-100"
            align="start"
            alignOffset={0}
            side="left"
            sideOffset={-60}
            positionMethod="fixed"
          >
            <div className="flex max-h-[calc(100dvh-var(--doc-cols-top,0)+(--spacing(-24)))] overflow-y-auto overscroll-contain">
              <TOCList />
            </div>
          </HoverCardContent>
        </HoverCard>
      </TOCMinimapContainer>
    </AnchorProvider>
  )
}

function TOCMinimapContainer(props: React.ComponentProps<"div">) {
  const activeAnchor = useActiveAnchor()
  return <div data-active-anchor={activeAnchor} {...props} />
}

function Minimap() {
  const items = useItems()
  const active = useActiveAnchor()

  return (
    <>
      {items.map((item) => (
        <div
          key={item.id}
          data-depth={item.original.depth}
          data-active={item.id === active || undefined}
          className={cn(
            "pointer-events-none h-0.5 w-6 shrink-0 rounded-full bg-foreground/35 transition-[background-color] duration-200 ease-out",
            "data-[depth=3]:ml-2 data-[depth=3]:w-4",
            "data-[depth=4]:ml-4 data-[depth=4]:w-2",
            "data-active:bg-foreground"
          )}
          aria-hidden
        />
      ))}
    </>
  )
}

function scrollToHeading(url: string) {
  history.pushState(null, "", url)
  document.getElementById(url.replace("#", ""))?.scrollIntoView({
    behavior: "instant",
  })
}

function handleItemClick(e: React.MouseEvent<HTMLAnchorElement>) {
  e.preventDefault()
  const url = e.currentTarget.getAttribute("href") ?? ""
  const title = e.currentTarget.textContent ?? ""
  const depth = Number(e.currentTarget.getAttribute("data-depth"))
  trackEvent({
    name: "toc_minimap_item_click",
    properties: { url, title, depth },
  })
  scrollToHeading(url)
}

function TOCList() {
  const items = useItems()
  const active = useActiveAnchor()
  const reducedMotion = useReducedMotion()

  return (
    <ul className="isolate flex size-full flex-col p-2.5 text-sm">
      {items.map((item) => (
        <li key={item.id} className="flex">
          <a
            href={item.original.url}
            data-depth={item.original.depth}
            data-active={item.id === active || undefined}
            className={cn(
              "relative w-full rounded-xl px-3 py-1.5 leading-snug transition-[background-color,opacity] duration-150 ease-out",
              "opacity-75 hover:opacity-100 data-active:font-semibold data-active:opacity-100",
              "data-[depth=3]:pl-6 data-[depth=4]:pl-9"
            )}
            onClick={handleItemClick}
          >
            {/* One highlight, which glides to wherever you are. */}
            {item.id === active && (
              <motion.span
                layoutId="toc-active"
                className="absolute inset-0 -z-1 rounded-xl bg-(--glass-lens)"
                transition={reducedMotion ? { duration: 0 } : settle}
                aria-hidden
              />
            )}
            {item.original.title}
          </a>
        </li>
      ))}
    </ul>
  )
}
