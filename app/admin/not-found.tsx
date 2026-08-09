import Link from "next/link"

export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-xs font-medium tracking-widest uppercase text-gray-400 mb-3">
        404
      </p>
      <h1 className="text-xl font-semibold text-gray-900 mb-2">
        Not found
      </h1>
      <p className="text-sm text-gray-500 mb-6">
        This record doesn&apos;t exist, or may have been deleted.
      </p>
      <Link
        href="/admin/dashboard"
        className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white"
      >
        Back to Dashboard
      </Link>
    </div>
  )
}
