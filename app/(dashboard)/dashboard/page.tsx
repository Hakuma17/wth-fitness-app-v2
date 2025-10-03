// app/(dashboard)/dashboard/page.tsx
export default function DashboardHome() {
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">แดชบอร์ด</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href="/dashboard/student"
          className="block rounded-lg border p-4 hover:bg-gray-50"
        >
          นักเรียน
        </a>
        <a
          href="/dashboard/instructor"
          className="block rounded-lg border p-4 hover:bg-gray-50"
        >
          ผู้สอน
        </a>
      </div>
    </main>
  );
}
