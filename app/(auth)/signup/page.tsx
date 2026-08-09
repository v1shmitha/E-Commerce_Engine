"use client"

import { signUp } from "@/engine/api/auth"
import { useState } from "react"

export default function SignUpPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await signUp(formData)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        action={handleSubmit}
        className="w-full max-w-sm space-y-5 border border-[#E0E0E0] p-8"
      >
        <h1
          className="text-2xl text-[#0A0A0A]"
          style={{ fontFamily: "var(--font-serif, serif)" }}
        >
          Create an account
        </h1>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label
              htmlFor="firstName"
              className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
            >
              First Name
            </label>
            <input
              id="firstName"
              name="firstName"
              required
              className="w-full border border-[#E0E0E0] px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] outline-none transition-colors"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="lastName"
              className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
            >
              Last Name
            </label>
            <input
              id="lastName"
              name="lastName"
              required
              className="w-full border border-[#E0E0E0] px-3 py-2.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] outline-none transition-colors"
            />
          </div>
        </div>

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

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="text-[10px] tracking-[0.15em] uppercase text-[#8C8C8C]"
          >
            Password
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

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0A0A0A] text-white py-3 text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign up"}
        </button>

        <p className="text-center text-xs text-[#8C8C8C]">
          Already have an account?{" "}
          <a href="/login" className="text-[#0A0A0A] underline underline-offset-2">
            Log in
          </a>
        </p>
      </form>
    </div>
  )
}
