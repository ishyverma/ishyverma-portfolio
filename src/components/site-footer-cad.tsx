import { cn } from "@/lib/utils"
import { SiteFooterLogotype } from "@/components/site-footer-brand"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

// Imported here rather than through `@/config/site`, which client components
// pull in, to keep the manifest out of client bundles.
import packageJson from "../../package.json"
import { BrandMark } from "./brand-mark"

const SITE_TITLE = USER.username

const SITE_SUBTITLE = packageJson.description

export function SiteFooterCad() {
  const githubLink = SOCIAL.github
  const linkedinLink = SOCIAL.linkedin

  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto border-x border-x-line group-has-data-[slot=layout-wide]/layout:container md:max-w-3xl">
        <div className="quiet pt-(--cell)">
          <div className="screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-4 py-3">
            <span className="font-heading text-3xl/none font-semibold">
              {SITE_TITLE}
            </span>
            <span className="text-sm text-muted-foreground">
              {SITE_SUBTITLE}
            </span>
          </div>

          <dl className="grid grid-cols-2 font-mono md:grid-cols-4">
            <Field label="Location">{USER.address}</Field>

            <Field label="Open to">Backend & AI engineering roles</Field>

            <Field label="Links">
              <ul className="flex flex-col gap-1">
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

      <div className="h-(--fade-bottom-height)" />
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
        "flex min-w-0 flex-col gap-1 border-line px-4 py-3 not-last:border-r",
        className
      )}
    >
      <dt className="text-xs/4 font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="flex-1 text-sm">{children}</dd>
    </div>
  )
}
