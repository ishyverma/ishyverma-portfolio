export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative enter-fade">
      <div className="pointer-events-none absolute inset-0">
        <div className="quiet mx-auto h-full md:max-w-3xl" />
      </div>
      <div className="mx-auto h-12 border-x border-line md:max-w-3xl" />
      {children}
    </div>
  )
}
