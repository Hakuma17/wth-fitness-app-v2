"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  height_cm: z
    .number({ invalid_type_error: "กรุณากรอกส่วนสูงเป็นตัวเลข" })
    .min(120, "ต่ำสุด 120 ซม.")
    .max(220, "สูงสุด 220 ซม."),
  weight_kg: z
    .number({ invalid_type_error: "กรุณากรอกน้ำหนักเป็นตัวเลข" })
    .min(30, "ต่ำสุด 30 กก.")
    .max(200, "สูงสุด 200 กก."),
  sit_reach_cm: z
    .number({ invalid_type_error: "กรุณากรอกระยะเอื้อมตัวเป็นตัวเลข" })
    .min(-20, "ต่ำสุด -20 ซม.")
    .max(60, "สูงสุด 60 ซม."),
  grip_kg: z
    .number({ invalid_type_error: "กรุณากรอแรงบีบมือเป็นตัวเลข" })
    .min(5, "ต่ำสุด 5 กก.")
    .max(100, "สูงสุด 100 กก."),
  chair60_count: z
    .number({ invalid_type_error: "กรุณากรอกจำนวนครั้งลุก-นั่ง" })
    .int("ต้องเป็นจำนวนเต็ม")
    .min(0, "ต่ำสุด 0 ครั้ง")
    .max(120, "สูงสุด 120 ครั้ง"),
  step3min_count: z
    .number({ invalid_type_error: "กรุณากรอกจำนวนครั้งก้าว 3 นาที" })
    .int("ต้องเป็นจำนวนเต็ม")
    .min(0, "ต่ำสุด 0 ครั้ง")
    .max(300, "สูงสุด 300 ครั้ง"),
});

export type TestWizardValues = z.infer<typeof schema>;

type Props = {
  roundId: string;
  onSaved?: (resultId: string, computed: { bmi: number; grip_rel: number }) => void;
};

export default function TestWizard({ roundId, onSaved }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<TestWizardValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      height_cm: 170,
      weight_kg: 65,
      sit_reach_cm: 25,
      grip_kg: 35,
      chair60_count: 20,
      step3min_count: 90,
    },
  });

  const height_cm = watch("height_cm");
  const weight_kg = watch("weight_kg");
  const grip_kg = watch("grip_kg");

  const bmi = useMemo(() => {
    const h = Number(height_cm);
    const w = Number(weight_kg);
    if (!h || !w) return 0;
    const m = h / 100;
    return Number((w / (m * m)).toFixed(2));
  }, [height_cm, weight_kg]);

  const grip_rel = useMemo(() => {
    const w = Number(weight_kg);
    const g = Number(grip_kg);
    if (!w || !g) return 0;
    return Number((g / w).toFixed(3));
  }, [grip_kg, weight_kg]);

  async function onSubmit(values: TestWizardValues) {
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          round_id: roundId,
          ...values,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { id: string };
      onSaved?.(data.id, { bmi, grip_rel });
      // keep values; optionally reset here if desired
      // reset();
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">ส่วนสูง (ซม.)</label>
          <input type="number" step="0.1" {...register("height_cm", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.height_cm && <p className="text-red-600 text-sm">{errors.height_cm.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">น้ำหนัก (กก.)</label>
          <input type="number" step="0.1" {...register("weight_kg", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.weight_kg && <p className="text-red-600 text-sm">{errors.weight_kg.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">เอื้อมตัว (ซม.)</label>
          <input type="number" step="0.1" {...register("sit_reach_cm", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.sit_reach_cm && <p className="text-red-600 text-sm">{errors.sit_reach_cm.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">แรงบีบมือ (กก.)</label>
          <input type="number" step="0.1" {...register("grip_kg", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.grip_kg && <p className="text-red-600 text-sm">{errors.grip_kg.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">ลุก-นั่ง 60 วินาที (ครั้ง)</label>
          <input type="number" {...register("chair60_count", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.chair60_count && <p className="text-red-600 text-sm">{errors.chair60_count.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">ก้าว 3 นาที (ครั้ง)</label>
          <input type="number" {...register("step3min_count", { valueAsNumber: true })} className="mt-1 w-full rounded-md border px-3 py-2" />
          {errors.step3min_count && <p className="text-red-600 text-sm">{errors.step3min_count.message}</p>}
        </div>
      </div>

      <div className="rounded-md bg-gray-50 p-4 text-sm text-gray-700">
        <div>ค่า BMI (คำนวณเฉพาะแสดงผล): <span className="font-semibold">{bmi || 0}</span></div>
        <div>แรงบีบสัมพันธ์ต่อน้ำหนัก (grip_rel): <span className="font-semibold">{grip_rel || 0}</span></div>
      </div>

      {serverError && <p className="text-red-600 text-sm">{serverError}</p>}

      <button type="submit" disabled={submitting} className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-60">
        {submitting ? "กำลังบันทึก..." : "บันทึกผลการทดสอบ"}
      </button>
    </form>
  );
}
