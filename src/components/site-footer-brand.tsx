import {
  WORDMARK_OUTLINE,
  WORDMARK_PATH,
  WORDMARK_VIEWBOX,
} from "./brand-wordmark"

export function SiteFooterLogotype() {
  return (
    <div className="overflow-hidden" aria-hidden>
      <svg
        className="container mx-auto block translate-y-[37.5%]"
        viewBox={WORDMARK_VIEWBOX}
        fill="none"
      >
        <defs>
          {/* Offset to the 32-unit glyph grid so the hatch meets every corner
              the same way. */}
          <pattern
            id="logotype-hatch"
            x="1"
            y="1"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <path
              className="stroke-foreground/15"
              d="M-1 1l2-2M0 8l8-8M7 9l2-2"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <path d={WORDMARK_PATH} fill="url(#logotype-hatch)" />
        <path
          className="stroke-foreground/15"
          d={WORDMARK_OUTLINE}
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}
