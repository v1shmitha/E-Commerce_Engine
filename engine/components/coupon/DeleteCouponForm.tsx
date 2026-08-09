"use client"

export function DeleteCouponForm({
  code,
  deleteAction,
}: {
  code: string
  deleteAction: () => Promise<void>
}) {
  return (
    <form
      action={deleteAction}
      onSubmit={(e) => {
        if (!confirm(`Delete coupon "${code}"? This cannot be undone.`)) {
          e.preventDefault()
        }
      }}
      className="mt-6 border-t pt-6"
    >
      <p className="text-sm text-gray-500">
        Existing orders that used this coupon keep their discount — only the
        code itself is removed.
      </p>
      <button
        type="submit"
        className="mt-3 rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        Delete Coupon
      </button>
    </form>
  )
}
