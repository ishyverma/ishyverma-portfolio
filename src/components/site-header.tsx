import Link from "next/link"

import { MAIN_NAV } from "@/config/site"
import { Separator } from "@/components/ui/separator"
import { BrandMark } from "@/components/brand-mark"
import { NavDesktop } from "@/components/nav-desktop"
import { SiteHeaderShell } from "@/components/site-header-shell"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader() {
  return (
    <SiteHeaderShell>
      <Link href="/" aria-label="Home">
        <BrandMark className="h-5 shrink-0 text-white transition-transform duration-200 ease-out-strong hover:scale-105 active:scale-95" />
      </Link>

      <div className="flex-1" />

      <NavDesktop items={MAIN_NAV} />

      <Separator
        orientation="vertical"
        className="max-sm:hidden data-vertical:h-5 data-vertical:self-center"
      />
      <ThemeToggle />
    </SiteHeaderShell>
  )
}
