import dynamic from "next/dynamic"

import { Scene } from "@/components/scene"
import { SiteBottomNav } from "@/components/site-bottom-nav"
import { SiteFooterCad } from "@/components/site-footer-cad"
import { SiteHeader } from "@/components/site-header"

const ScrollToTop = dynamic(() =>
  import("@/components/scroll-to-top").then((mod) => mod.ScrollToTop)
)

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    // References:
    // - https://base-ui.com/react/overview/quick-start#portals
    // - https://base-ui.com/react/overview/quick-start#ios-26-safari
    <div className="group/layout relative isolate">
      <div
        className="fixed inset-0 -z-20 h-lvh bg-mat transition-[background-color] duration-300 ease-out"
        aria-hidden
      >
        <div data-slot="site-light" className="absolute inset-0">
          <Scene name="light" className="absolute inset-0" />
          <Scene name="tiles" className="absolute inset-0" />
        </div>
      </div>
      <SiteHeader />
      <main className="max-w-screen overflow-x-clip px-2">{children}</main>
      <SiteFooterCad />
      <SiteBottomNav />
      <ScrollToTop />
    </div>
  )
}
