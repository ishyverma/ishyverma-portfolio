import Link from "next/link"

import { MAIN_NAV } from "@/config/site"
import { Separator } from "@/components/ui/separator"
import { BrandMark } from "@/components/brand-mark"
import { CommandMenu } from "@/components/command-menu"
import { NavDesktop } from "@/components/nav-desktop"
import { SiteHeaderShell } from "@/components/site-header-shell"
import { ThemeToggle } from "@/components/theme-toggle"
import { getAllDocs } from "@/features/doc/data/documents"
import type { DocPreview } from "@/features/doc/types/document"

export function SiteHeader() {
  const docs = getAllDocs()

  // Minimize data serialized to client component - only send necessary fields
  const docPreviews: DocPreview[] = docs.map((doc) => ({
    slug: doc.slug,
    title: doc.metadata.title,
    category: doc.metadata.category,
  }))

  return (
    <SiteHeaderShell>
      <Link href="/" aria-label="Home">
        <BrandMark className="h-6 shrink-0 text-primary" />
      </Link>

      <div className="flex-1" />

      <NavDesktop items={MAIN_NAV} />

      <div className="flex items-center max-sm:*:data-[slot=command-menu-trigger]:hidden">
        <Separator
          orientation="vertical"
          className="mr-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
        />
        <CommandMenu docs={docPreviews} enabledHotkeys />
        <Separator
          orientation="vertical"
          className="mx-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
        />
        <ThemeToggle />
      </div>
    </SiteHeaderShell>
  )
}
