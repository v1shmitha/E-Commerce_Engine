"use client"

import { useState } from "react"
import { CheckCircle2 } from "lucide-react"
import { updatePassword } from "@/engine/api/auth"

export function ResetPasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)
    setError(null)
    const result = await updatePassword(formData)
    setLoading(false)

    if (result?.error) {
      setError(result.error)
    } else {
      setDone(true)
    }
  }

  if (done) {
    return (
      <div className="w-full max-w-sm border border-[#E0E0E0] p-8 text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F2F2]">
          <CheckCircle2 className="h-5 w-5 text-[#0A0A0A]" strokeWidth={1.5} />
        </div>
        <h1
          className="text-2xl text-[#0A0A0A]"
          style={{ fontFamily: "var(--font-serif, serif)" }}
        >
          Password updated
        </h1>
        <p className="mt-3 text-sm text-[#8C8C8C] leading-relaxed">
          Your password has been changed successfully.
        </p>
        <a
          href="/account"
          className="mt-6 inline-block w-full bg-[#0A0A0A] text-white py-3 text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#2a2a2a] transition-colors"
        >
          Continue to your account
        </a>
      </div>
    )
  }

  return (
    <form
      action={handleSubmit}
      className="w-full max-w-sm space-y-5 border border-[#E0E0E0] p-8"
    >
      <h1
        className="text-2xl text-[#0A0A0A]"
        style={{ fontFamily: "var(--font-serif, serif)" }}
      >
        Set a new password
      </h1>

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
        >
          New Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="w-full border border-[#E0E0E0] px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] outline-none transition-colors"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="confirmPassword"
          className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
        >
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={6}
          className="w-full border border-[#E0E0E0] px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] outline-none transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#0A0A0A] text-white py-3 text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-50"
      >
        {loading ? "Updating..." : "Update password"}
      </button>
    </form>
  )
}
