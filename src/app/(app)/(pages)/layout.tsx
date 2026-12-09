import { NuqsAdapter } from "nuqs/adapters/next/app"

export default function PagesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="quiet mx-auto enter pt-12 md:max-w-3xl">
      <NuqsAdapter>{children}</NuqsAdapter>
    </div>
  )
}
