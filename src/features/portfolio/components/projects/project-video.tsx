"use client"

import { useMediaQuery } from "@/hooks/use-media-query"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

type Video = { src: string; title: string }

/** Plays the project's video above its row while the pointer is on it. */
export function ProjectVideoPreview({
  children,
  ...video
}: Video & { children: React.ReactNode }) {
  return (
    <HoverCard>
      <HoverCardTrigger delay={150} closeDelay={100} render={<div />}>
        {children}
      </HoverCardTrigger>
      <HoverCardContent
        className="w-120 max-w-[calc(100vw-2rem)] p-2"
        side="top"
        sideOffset={8}
      >
        <VideoPlayer {...video} />
      </HoverCardContent>
    </HoverCard>
  )
}

/** The same video in the project's details, for screens that can't hover. */
export function ProjectVideoInline(video: Video) {
  const canNotHover = useMediaQuery("(hover: none)")
  if (!canNotHover) return null
  return <VideoPlayer {...video} isInline />
}

function VideoPlayer({ src, title, isInline }: Video & { isInline?: boolean }) {
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)")
  return (
    <video
      className="block aspect-video w-full rounded-lg bg-black"
      // The time makes iOS show that frame before it plays.
      src={isInline ? `${src}#t=0.5` : src}
      aria-label={`${title} video`}
      autoPlay={!isInline && !isStill}
      controls={isInline || isStill}
      preload="metadata"
      muted
      loop
      playsInline
    />
  )
}
