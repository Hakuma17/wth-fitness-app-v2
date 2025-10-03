"use client";

// app/(auth)/login/page.tsx
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      // Validate email domain
      const allowedDomain = process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN;
      if (allowedDomain) {
        const emailDomain = email.split("@")[1];
        if (!emailDomain || emailDomain.toLowerCase() !== allowedDomain.toLowerCase()) {
          throw new Error(`กรุณาใช้อีเมลจากโดเมน @${allowedDomain} เท่านั้น`);
        }
      }

      const redirectTo = `${location.origin}/dashboard`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo },
      });
      if (error) throw error;
      setMessage("เราได้ส่งลิงก์เข้าสู่ระบบไปยังอีเมลของคุณแล้ว");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-semibold text-center">เข้าสู่ระบบ</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              อีเมล
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              placeholder={
                process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN
                  ? `you@${process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN}`
                  : "you@example.com"
              }
            />
            {process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN && (
              <p className="text-xs text-gray-500">
                กรุณาใช้อีเมลจากโดเมน @{process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-60"
          >
            {loading ? "กำลังส่งลิงก์..." : "ส่งลิงก์เข้าสู่ระบบ"}
          </button>
        </form>
        {message && <p className="text-green-600 text-sm text-center">{message}</p>}
        {error && <p className="text-red-600 text-sm text-center">{error}</p>}
      </div>
    </main>
  );
}
