/** The navbar: a Dynamic Island, eight columns wide. */
export function SiteHeaderShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-(--header-height)" />

      <header className="pointer-events-none fixed inset-x-0 top-3 z-50">
        <div
          data-slot="island"
          className="pointer-events-auto mx-auto flex h-11 w-56 items-center gap-2 rounded-full bg-black pr-2 pl-5 text-white shadow-[0_8px_30px_-8px_rgb(0_0_0/0.45)] [--border:oklch(1_0_0/0.25)] [--foreground:white] [--muted-foreground:oklch(1_0_0/0.75)] [--muted:oklch(1_0_0/0.16)] [--primary:white] [--ring:white] sm:w-96 sm:gap-3"
        >
          {children}
        </div>
      </header>
    </>
  )
}
