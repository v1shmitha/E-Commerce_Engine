import Link from "next/link"

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-xs tracking-widest uppercase text-gray-400 mb-3">
        404
      </p>
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">
        Page not found
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        The page you&apos;re looking for doesn&apos;t exist, or may have been
        moved.
      </p>
      <Link
        href="/"
        className="rounded-md bg-black px-5 py-2.5 text-sm font-medium text-white"
      >
        Back to Home
      </Link>
    </div>
  )
}
