// app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { createServer } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <section className="min-h-screen">
      <nav className="border-b bg-white">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <a href="/dashboard" className="font-semibold">WTH Fitness</a>
          <div className="text-sm text-gray-600">{user.email}</div>
        </div>
      </nav>
      <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
    </section>
  );
}
