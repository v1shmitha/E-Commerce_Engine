import Link from "next/link"

export default function StoreNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <p className="text-[11px] tracking-[0.2em] uppercase text-[#8C8C8C] mb-4">
        404
      </p>
      <h1
        className="text-3xl md:text-4xl text-[#0A0A0A] mb-4"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Page not found
      </h1>
      <p className="text-sm text-[#8C8C8C] leading-relaxed mb-10">
        The page you&apos;re looking for doesn&apos;t exist, or may have been
        moved.
      </p>
      <div className="flex items-center justify-center gap-6">
        <Link
          href="/"
          className="bg-[#0A0A0A] text-white px-6 py-3 text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#2a2a2a] transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/products"
          className="text-[11px] tracking-[0.15em] uppercase text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5"
        >
          Shop All Products
        </Link>
      </div>
    </div>
  )
}
