// app/(dashboard)/dashboard/student/page.tsx
"use client";

import TestWizard from "@/components/forms/TestWizard";
import { useState } from "react";

export default function StudentSummary() {
  const [toast, setToast] = useState<string | null>(null);
  const roundId = "00000000-0000-0000-0000-000000000000"; // TODO: replace with real round id from class context

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-semibold">สรุปสมรรถภาพ</h1>
      <TestWizard
        roundId={roundId}
        onSaved={() => {
          setToast("บันทึกสำเร็จ");
          setTimeout(() => setToast(null), 2500);
        }}
      />
      {toast && (
        <div className="rounded-md bg-green-50 text-green-800 px-4 py-2 text-sm w-fit">
          {toast}
        </div>
      )}
    </main>
  );
}
