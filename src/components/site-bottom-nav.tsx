import Link from "next/link"

import { MOBILE_NAV } from "@/config/site"
import { Glass } from "@/components/glass/glass"
import { AppearanceDock } from "@/features/appearance/appearance-dock"
import { VisitorCount } from "@/features/visitors/visitor-count"

export function SiteBottomNav() {
  return (
    <div className="fixed bottom-[calc(--spacing(2)+env(safe-area-inset-bottom,0))] left-1/2 z-50 flex w-max -translate-x-1/2 items-center gap-1 sm:bottom-3">
      <Glass
        className="flex h-9 items-center rounded-full px-1 sm:hidden"
        render={<nav aria-label="Pages" />}
      >
        {MOBILE_NAV.map(({ title, href }) => (
          <Link
            key={href}
            href={href}
            className="flex h-9 items-center px-2 text-[13px] font-medium transition-transform duration-160 ease-out-strong active:scale-97"
          >
            {title}
          </Link>
        ))}
      </Glass>

      <AppearanceDock />
      <VisitorCount />
    </div>
  )
}
