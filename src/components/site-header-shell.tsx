/** A glass pill floating over the page. */
export function SiteHeaderShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-(--header-height)" />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 h-(--header-height) px-2">
        {/* Behind the content, so its backdrop filter doesn't trap popups. */}
        <div className="site-header-glass" aria-hidden />
        <div className="pointer-events-auto relative mx-auto flex h-full translate-y-1 items-center gap-2 pr-2 pl-4 group-has-data-[slot=layout-wide]/layout:container max-sm:px-3 sm:gap-4 md:max-w-3xl">
          {children}
        </div>
      </header>
    </>
  )
}
