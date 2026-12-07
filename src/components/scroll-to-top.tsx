"use client"

import { useEffect, useState } from "react"
import { ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useIsScrolled } from "@/hooks/use-is-scrolled"
import { Button } from "@/components/ui/button"

export function ScrollToTop({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const visible = useIsScrolled() === true
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("down")

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      setScrollDirection(window.scrollY > last ? "down" : "up")
      last = window.scrollY
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <Button
      data-visible={visible}
      data-scroll-direction={scrollDirection}
      className={cn(
        "[--bottom:0.5rem] sm:[--bottom:1rem] lg:[--bottom:2rem]",
        "fixed right-4 bottom-[calc(var(--bottom,0.5rem)+env(safe-area-inset-bottom,0))] z-50 lg:right-8",
        "transition-[background-color,opacity,visibility] duration-300 data-[scroll-direction=down]:opacity-80 data-[scroll-direction=up]:opacity-100 data-[visible=false]:invisible data-[visible=false]:opacity-0",
        "data-[scroll-direction=down]:hover:opacity-100",
        className
      )}
      variant="eink"
      size="icon-sm"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
      {...props}
    >
      <ArrowUpIcon />
    </Button>
  )
}
