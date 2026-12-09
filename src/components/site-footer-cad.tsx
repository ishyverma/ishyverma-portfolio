import Link from "next/link"

import { cn } from "@/lib/utils"
import { SiteFooterLogotype } from "@/components/site-footer-brand"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

import { BrandMark } from "./brand-mark"

const SITE_TITLE = USER.username

export function SiteFooterCad() {
  const githubLink = SOCIAL.github
  const linkedinLink = SOCIAL.linkedin

  return (
    <footer className="max-w-screen overflow-x-clip px-2 render-when-near">
      <div className="mx-auto group-has-data-[slot=layout-wide]/layout:container md:max-w-3xl">
        <div className="quiet pt-(--cell)">
          <div className="screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 px-(--u) py-[calc(var(--u)/2)]">
            <span className="font-heading text-3xl/(--u) font-semibold">
              {SITE_TITLE}
            </span>
          </div>

          <dl className="grid grid-cols-2 font-mono md:grid-cols-4">
            <Field label="Location">{USER.address}</Field>

            <Field label="Open to">Backend & AI engineering roles</Field>

            <Field label="Links">
              <ul className="flex flex-col">
                <li>
                  <a
                    className="link-underline"
                    href={githubLink.href}
                    target="_blank"
                    rel="noopener"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    className="link-underline"
                    href={linkedinLink.href}
                    target="_blank"
                    rel="noopener"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <Link className="link-underline" href="/design-system">
                    Design system
                  </Link>
                </li>
              </ul>
            </Field>

            <Field label="Signed">
              <div className="flex h-full flex-col justify-end gap-2">
                <BrandMark className="h-8 self-start text-foreground" />
                <span className="border-t border-line pt-2 font-sans text-sm/none font-medium tracking-wide uppercase">
                  {USER.displayName}
                </span>
              </div>
            </Field>
          </dl>
        </div>
      </div>

      <SiteFooterLogotype />

      {/* Phones: clear of the buttons. */}
      <div className="h-16 sm:hidden" />
      <div className="pb-[env(safe-area-inset-bottom,0)]" />
    </footer>
  )
}

function Field({
  className,
  label,
  children,
}: {
  className?: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col border-line px-(--u) py-[calc(var(--u)/2)]",
        className
      )}
    >
      <dt className="text-xs/(--u) font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="flex-1 text-sm/(--u)">{children}</dd>
    </div>
  )
}
