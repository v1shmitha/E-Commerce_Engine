"use client"

import { useState } from "react"
import { MailCheck } from "lucide-react"
import { requestPasswordReset } from "@/engine/api/auth"

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState("")

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await requestPasswordReset(formData)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
    } else {
      setSubmittedEmail(formData.get("email") as string)
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-sm border border-[#E0E0E0] p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F2F2]">
            <MailCheck className="h-5 w-5 text-[#0A0A0A]" strokeWidth={1.5} />
          </div>

          <h1
            className="text-2xl text-[#0A0A0A]"
            style={{ fontFamily: "var(--font-serif, serif)" }}
          >
            Check your email
          </h1>

          <p className="mt-3 text-sm text-[#8C8C8C] leading-relaxed">
            We&apos;ve sent a link to reset your password to{" "}
            <span className="font-medium text-[#0A0A0A]">{submittedEmail}</span>.
          </p>

          <div className="mt-6 border-t border-[#E0E0E0] pt-5">
            <p className="text-xs text-[#8C8C8C] leading-relaxed">
              Didn&apos;t get it? Check your spam folder, or try sending it
              again.
            </p>
          </div>

          <a
            href="/login"
            className="mt-6 inline-block text-[11px] tracking-[0.15em] uppercase text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5"
          >
            Back to log in
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        action={handleSubmit}
        className="w-full max-w-sm space-y-5 border border-[#E0E0E0] p-8"
      >
        <div>
          <h1
            className="text-2xl text-[#0A0A0A]"
            style={{ fontFamily: "var(--font-serif, serif)" }}
          >
            Reset your password
          </h1>
          <p className="mt-2 text-sm text-[#8C8C8C] leading-relaxed">
            Enter the email associated with your account and we&apos;ll send
            you a link to reset your password.
          </p>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            <p>{error}</p>
            {error.includes("No account found") && (
              <p className="mt-1">
                <a href="/signup" className="underline underline-offset-2">
                  Create an account
                </a>{" "}
                instead?
              </p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full border border-[#E0E0E0] px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0A0A0A] text-white py-3 text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send reset link"}
        </button>

        <p className="text-center text-xs text-[#8C8C8C]">
          <a href="/login" className="text-[#0A0A0A] underline underline-offset-2">
            Back to log in
          </a>
        </p>
      </form>
    </div>
  )
}
