import { cn } from "@/lib/utils"
import { Plants } from "@/features/plants/plants"
import { USER } from "@/features/portfolio/data/user"
import { VisitorMilestone } from "@/features/visitors/visitor-milestone"

import { HeroContactButton } from "./hero-contact-button"

/** Tightening, so the name lands as one thing. */
const LETTER_DELAYS = [0, 35, 65, 90, 110]

/**
 * Everything sits on the page's grid of `--cell`, 8 columns on mobile and 16
 * from `sm`, whose edges line up with the page column below (`max-w-3xl` is
 * exactly 16 × 48px).
 */
export function Hero() {
  return (
    <section className="relative -mx-2 -mt-(--header-height) flex min-h-svh flex-col justify-center pt-[calc(var(--header-height)+var(--cell))] pb-(--cell)">
      <div className="relative mx-auto w-[calc(var(--cell)*8)] sm:w-[calc(var(--cell)*16)]">
        <div className="relative grid auto-rows-(--cell) grid-cols-[repeat(8,var(--cell))] items-center justify-items-center text-center sm:grid-cols-[repeat(16,var(--cell))]">
          <p className="col-span-4 col-start-3 row-start-1 enter font-handwritten text-[calc(var(--cell)*0.55)]/none sm:col-start-7 sm:row-start-1">
            my name is
            <svg
              className="mx-auto mt-0.5 h-2 w-20"
              viewBox="0 0 80 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M2 4Q40 0 78 3M10 8Q42 4 70 8" />
            </svg>
          </p>

          <div className="relative col-span-8 col-start-1 row-span-3 row-start-2 flex size-full items-center justify-center max-sm:px-2 sm:col-span-10 sm:col-start-4 sm:row-span-4 sm:row-start-2">
            <svg
              className="absolute inset-0 size-full enter-draw overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path
                vectorEffect="non-scaling-stroke"
                d="M0 1.5Q30 -1 100 0Q100.8 45 100 100Q55 98.5 0 100Q-0.6 50 0 0.5"
              />
            </svg>
            <h1 className="font-pixel text-[calc(var(--cell)*1.6)]/none font-medium uppercase [-webkit-text-stroke:3px_currentColor] sm:text-[calc(var(--cell)*2.75)]/none sm:[-webkit-text-stroke-width:7px]">
              <span className="flex" aria-hidden>
                {[...USER.firstName].map((letter, i) => (
                  <span
                    key={i}
                    className="enter"
                    style={
                      {
                        "--enter-delay": `${40 + (LETTER_DELAYS[i] ?? 110)}ms`,
                      } as React.CSSProperties
                    }
                  >
                    {letter}
                  </span>
                ))}
              </span>
              <span className="sr-only">{USER.displayName}</span>
            </h1>
          </div>

          <p className="col-span-8 col-start-1 row-start-6 flex enter items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase enter-delay-160 sm:col-start-5 sm:row-start-6">
            <span className="size-2.5 shrink-0 rounded-full bg-current" />
            Open to backend & AI roles
          </p>

          <p className="col-span-full row-span-3 row-start-7 font-heading text-[calc(var(--cell)*0.8)]/[calc(var(--cell)*1)] font-bold tracking-tight sm:row-start-7 sm:text-[calc(var(--cell)*1.25)]/[calc(var(--cell)*1.25)]">
            <span className="block enter enter-delay-190">
              I build systems that <RingIcon className="max-sm:hidden" />
            </span>
            <span className="block enter enter-delay-230">
              don&apos;t lose work. <FlowerIcon />
            </span>
          </p>

          <div className="col-span-full row-start-10 enter enter-delay-270">
            <HeroContactButton emailB64={USER.emailB64} />
          </div>

          <div className="col-span-full row-start-11 enter enter-delay-310">
            <VisitorMilestone />
          </div>

          {/* Room for the plants, which fill the margins on wide screens. */}
          <div className="col-start-1 row-start-13 sm:row-start-12" />
        </div>
      </div>

      <Plants />
    </section>
  )
}

function RingIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("inline-block size-[0.8em] align-[-0.08em]", className)}
      viewBox="0 0 32 32"
      aria-hidden
    >
      <circle cx="16" cy="16" r="15" className="fill-foreground" />
      <circle
        cx="16"
        cy="16"
        r="7"
        strokeWidth="5"
        className="fill-none stroke-secondary"
      />
    </svg>
  )
}

function FlowerIcon() {
  return (
    <svg
      className="inline-block size-[0.85em] align-[-0.1em]"
      viewBox="0 0 32 32"
      aria-hidden
    >
      {[0, 45, 90, 135].map((angle) => (
        <ellipse
          key={angle}
          cx="16"
          cy="16"
          rx="3.6"
          ry="15.5"
          className="fill-foreground"
          transform={`rotate(${angle} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="3.5" className="fill-secondary" />
    </svg>
  )
}
