import Link from "next/link"

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <nav className="flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-[#8C8C8C] mb-8">
        <Link href="/" className="hover:text-[#0A0A0A]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#0A0A0A]">{title}</span>
      </nav>

      <h1
        className="text-3xl md:text-4xl text-[#0A0A0A] mb-2"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        {title}
      </h1>
      <p className="text-xs text-[#8C8C8C] mb-10">Last updated: {updated}</p>

      <div className="space-y-6 text-sm text-[#0A0A0A] leading-relaxed [&_h2]:text-lg [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:font-medium [&_p]:text-[#8C8C8C] [&_li]:text-[#8C8C8C] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1">
        {children}
      </div>
    </div>
  )
}
