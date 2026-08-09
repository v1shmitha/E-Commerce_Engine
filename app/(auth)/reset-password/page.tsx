import { createClient } from "@/engine/lib/supabase/server"
import { ResetPasswordForm } from "@/engine/components/auth/ResetPasswordForm"

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()

  if (!data.user) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-sm border border-[#E0E0E0] p-8 text-center">
          <h1
            className="text-2xl text-[#0A0A0A]"
            style={{ fontFamily: "var(--font-serif, serif)" }}
          >
            Link expired
          </h1>
          <p className="mt-3 text-sm text-[#8C8C8C] leading-relaxed">
            This password reset link is invalid or has expired.
          </p>
          <a
            href="/forgot-password"
            className="mt-6 inline-block text-[11px] tracking-[0.15em] uppercase text-[#0A0A0A] border-b border-[#0A0A0A] pb-0.5"
          >
            Request a new link
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <ResetPasswordForm />
    </div>
  )
}
