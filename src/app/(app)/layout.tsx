import dynamic from "next/dynamic"

import { SiteBottomNav } from "@/components/site-bottom-nav"
import { SiteFooterCad } from "@/components/site-footer-cad"
import { SiteHeader } from "@/components/site-header"
import { SiteLight } from "@/components/site-light"

const ScrollToTop = dynamic(() =>
  import("@/components/scroll-to-top").then((mod) => mod.ScrollToTop)
)

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    // References:
    // - https://base-ui.com/react/overview/quick-start#portals
    // - https://base-ui.com/react/overview/quick-start#ios-26-safari
    <div className="group/layout relative isolate">
      <div className="fixed inset-0 -z-20 h-lvh bg-mat" aria-hidden>
        <SiteLight />
      </div>
      <div
        className="pointer-events-none absolute inset-0 -z-10 graph-paper [--grid-top:calc(var(--header-height)+var(--cell))]"
        aria-hidden
      />
      <SiteHeader />
      <main className="max-w-screen overflow-x-clip px-2">{children}</main>
      <SiteFooterCad />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 lg:hidden"
        aria-hidden
      >
        <div className="h-(--fade-bottom-height) bg-linear-to-b from-transparent to-mat mask-linear-[to_top,var(--background)_25%,transparent] backdrop-blur-[1px]" />
        <div className="bg-mat pb-[env(safe-area-inset-bottom,0)]" />
      </div>
      <SiteBottomNav />
      <ScrollToTop />
    </div>
  )
}
