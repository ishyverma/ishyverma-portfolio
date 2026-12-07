import Link from "next/link"

import { MOBILE_NAV } from "@/config/site"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { CommandMenu } from "@/components/command-menu"
import { getAllDocs } from "@/features/doc/data/documents"
import type { DocPreview } from "@/features/doc/types/document"

export function SiteBottomNav() {
  const docs = getAllDocs()

  // Minimize data serialized to client component - only send necessary fields
  const docPreviews: DocPreview[] = docs.map((doc) => ({
    slug: doc.slug,
    title: doc.metadata.title,
    category: doc.metadata.category,
  }))

  return (
    <div
      className={cn(
        "fixed! bottom-[calc(--spacing(2)+env(safe-area-inset-bottom,0))] left-1/2 z-50 flex w-fit -translate-x-1/2 items-center bg-popover py-1 pr-1 pl-2.5 shadow-md ring ring-foreground sm:hidden dark:ring-muted-foreground",
        "*:data-[slot=command-menu-trigger]:min-w-20 *:data-[slot=command-menu-trigger]:gap-2 *:data-[slot=command-menu-trigger]:rounded-none *:data-[slot=command-menu-trigger]:border-none *:data-[slot=command-menu-trigger]:bg-transparent *:data-[slot=command-menu-trigger]:px-0 *:data-[slot=command-menu-trigger]:hover:bg-transparent *:data-[slot=command-menu-trigger]:active:scale-none"
      )}
    >
      <CommandMenu docs={docPreviews} />
      <Separator
        orientation="vertical"
        className="mr-1 ml-2.5 data-vertical:h-6 data-vertical:self-center"
      />
      {MOBILE_NAV.map(({ title, href }) => (
        <Link
          key={href}
          href={href}
          className="flex h-8 items-center px-2.5 text-sm font-medium transition-transform duration-160 ease-out-strong active:scale-97"
        >
          {title}
        </Link>
      ))}
    </div>
  )
}
