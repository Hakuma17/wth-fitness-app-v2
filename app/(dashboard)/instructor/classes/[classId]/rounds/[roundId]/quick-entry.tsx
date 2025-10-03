// c:\Users\Lenovo\Desktop\WeightTraining\wth-fitness-app\app\(dashboard)\instructor\classes\[classId]\rounds\[roundId]\quick-entry.tsx
"use client";

import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { createClient } from "@/lib/supabase/server";

type Student = {
  user_id: string;
  student_code: string | null;
  name: string | null;
};

type ResultValues = {
  height_cm?: number | null;
  weight_kg?: number | null;
  sit_reach_cm?: number | null;
  grip_kg?: number | null;
  chair60_count?: number | null;
  step3min_count?: number | null;
};

type InitialResult = ResultValues & {
  user_id: string;
  id?: string;
};

type RowData = Student &
  ResultValues & {
    _id?: string; // existing result id (if any)
  };

type Props = {
  roundId: string;
  classId: string;
  students: Student[]; // fetched server-side (enrollments for the class)
  initialResults?: InitialResult[]; // optional: existing results for this round
};

const EDITABLE_COLS = [
  "height_cm",
  "weight_kg",
  "sit_reach_cm",
  "grip_kg",
  "chair60_count",
  "step3min_count",
] as const;

type EditableColId = (typeof EDITABLE_COLS)[number];

export default function QuickEntry({ roundId, classId, students, initialResults = [] }: Props) {
  const supabase = React.useMemo(() => createClient(), []);
  const [rows, setRows] = React.useState<RowData[]>(() => {
    const existingByUser = new Map<string, InitialResult>();
    initialResults.forEach((r) => existingByUser.set(r.user_id, r));
    return students.map((s) => {
      const found = existingByUser.get(s.user_id);
      return {
        user_id: s.user_id,
        student_code: s.student_code ?? "",
        name: s.name ?? "",
        _id: found?.id,
        height_cm: found?.height_cm ?? null,
        weight_kg: found?.weight_kg ?? null,
        sit_reach_cm: found?.sit_reach_cm ?? null,
        grip_kg: found?.grip_kg ?? null,
        chair60_count: found?.chair60_count ?? null,
        step3min_count: found?.step3min_count ?? null,
      };
    });
  });

  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Focus management: query inputs by data attributes rather than storing many refs
  const moveFocus = React.useCallback((rowIdx: number, colId: EditableColId) => {
    const el = document.querySelector<HTMLInputElement>(
      `input[data-row-idx="${rowIdx}"][data-col-id="${colId}"]`
    );
    el?.focus();
    el?.select();
  }, []);

  const getNextCell = React.useCallback(
    (rowIdx: number, colId: EditableColId, direction: "next" | "prev") => {
      const colIdx = EDITABLE_COLS.indexOf(colId);
      if (colIdx === -1) return null;
      let nextRow = rowIdx;
      let nextColIdx = direction === "next" ? colIdx + 1 : colIdx - 1;
      if (nextColIdx >= EDITABLE_COLS.length) {
        nextColIdx = 0;
        nextRow = rowIdx + 1;
      } else if (nextColIdx < 0) {
        nextColIdx = EDITABLE_COLS.length - 1;
        nextRow = rowIdx - 1;
      }
      if (nextRow < 0 || nextRow >= rows.length) return null;
      return { rowIdx: nextRow, colId: EDITABLE_COLS[nextColIdx] as EditableColId };
    },
    [rows.length]
  );

  const onNumericChange = (rowIdx: number, key: EditableColId, v: string) => {
    const parsed =
      v === "" || v === null || v === undefined ? null : (Number(v) as number);
    setRows((prev) => {
      const next = [...prev];
      next[rowIdx] = { ...next[rowIdx], [key]: Number.isNaN(parsed) ? null : parsed };
      return next;
    });
  };

  const onPasteColumn = (rowIdx: number, key: EditableColId, e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!text) return;
    // Accept CSV or TSV; take first column for target column
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) return;
    e.preventDefault();

    setRows((prev) => {
      const next = [...prev];
      for (let i = 0; i < lines.length && rowIdx + i < next.length; i++) {
        const cells = lines[i].split(/\t|,/);
        const raw = cells[0]?.trim() ?? "";
        const num = raw === "" ? null : Number(raw);
        (next[rowIdx + i] as any)[key] = Number.isFinite(num) ? num : null;
      }
      return next;
    });
  };

  const columns = React.useMemo<ColumnDef<RowData>[]>(() => {
    const numericCell =
      (key: EditableColId) =>
      ({ row, getValue }: { row: any; getValue: () => any }) => {
        const rowIdx = row.index as number;
        const val = getValue() as number | null | undefined;
        return (
          <input
            type="number"
            step={key === "chair60_count" || key === "step3min_count" ? 1 : 0.1}
            className="w-full rounded border px-2 py-1 focus:outline-none focus:ring-2 focus:ring-black/20"
            value={val ?? ""}
            onChange={(e) => onNumericChange(rowIdx, key, e.target.value)}
            onPaste={(e) => onPasteColumn(rowIdx, key, e)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                const nxt = getNextCell(
                  rowIdx,
                  key,
                  e.shiftKey && e.key === "Tab" ? "prev" : "next"
                );
                if (nxt) moveFocus(nxt.rowIdx, nxt.colId);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const dir = e.key === "ArrowDown" ? "next" : "prev";
                const nxt = getNextCell(rowIdx, key, dir);
                if (nxt) moveFocus(nxt.rowIdx, key);
              }
            }}
            data-row-idx={rowIdx}
            data-col-id={key}
          />
        );
      };

    return [
      {
        accessorKey: "student_code",
        header: "Student Code",
        cell: ({ getValue }) => (
          <div className="text-sm text-gray-700">{String(getValue() ?? "")}</div>
        ),
      },
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ getValue }) => (
          <div className="text-sm text-gray-700">{String(getValue() ?? "")}</div>
        ),
      },
      { accessorKey: "height_cm", header: "Height (cm)", cell: numericCell("height_cm") },
      { accessorKey: "weight_kg", header: "Weight (kg)", cell: numericCell("weight_kg") },
      { accessorKey: "sit_reach_cm", header: "Sit & Reach (cm)", cell: numericCell("sit_reach_cm") },
      { accessorKey: "grip_kg", header: "Grip (kg)", cell: numericCell("grip_kg") },
      { accessorKey: "chair60_count", header: "Chair-60 (count)", cell: numericCell("chair60_count") },
      { accessorKey: "step3min_count", header: "Step 3-min (count)", cell: numericCell("step3min_count") },
    ] as ColumnDef<RowData>[];
  }, [getNextCell, moveFocus]);

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      // Determine which rows have any measurement filled
      const changed = rows.filter((r) =>
        EDITABLE_COLS.some((k) => r[k] != null)
      );

      if (changed.length === 0) {
        setMessage("ไม่มีข้อมูลสำหรับบันทึก");
        setSaving(false);
        return;
      }

      // Fetch existing results for this round to get IDs
      const userIds = changed.map((r) => r.user_id);
      const { data: existing, error: fetchErr } = await supabase
        .from("test_results")
        .select("id,user_id")
        .eq("round_id", roundId)
        .in("user_id", userIds);

      if (fetchErr) {
        throw new Error(`โหลดข้อมูลเดิมล้มเหลว: ${fetchErr.message}`);
      }

      const idByUser = new Map<string, string>();
      (existing ?? []).forEach((r) => idByUser.set(r.user_id, r.id));

      // Build update payload (existing id) and insert payload (no existing)
      const updates = changed
        .filter((r) => idByUser.has(r.user_id))
        .map((r) => ({
          id: idByUser.get(r.user_id)!,
          user_id: r.user_id,
          round_id: roundId,
          height_cm: r.height_cm ?? null,
          weight_kg: r.weight_kg ?? null,
          sit_reach_cm: r.sit_reach_cm ?? null,
          grip_kg: r.grip_kg ?? null,
          chair60_count: r.chair60_count ?? null,
          step3min_count: r.step3min_count ?? null,
        }));

      const inserts = changed
        .filter((r) => !idByUser.has(r.user_id))
        .map((r) => ({
          user_id: r.user_id,
          round_id: roundId,
          height_cm: r.height_cm ?? null,
          weight_kg: r.weight_kg ?? null,
          sit_reach_cm: r.sit_reach_cm ?? null,
          grip_kg: r.grip_kg ?? null,
          chair60_count: r.chair60_count ?? null,
          step3min_count: r.step3min_count ?? null,
        }));

      // Update existing (batch by id via upsert on id)
      if (updates.length > 0) {
        const { error: upErr } = await supabase
          .from("test_results")
          .upsert(updates, { onConflict: "id" });
        if (upErr) {
          throw new Error(`อัปเดตข้อมูลล้มเหลว: ${upErr.message}`);
        }
      }

      // Try to insert new ones (may be blocked by RLS given current policies)
      let inserted = 0;
      if (inserts.length > 0) {
        const { error: insErr, count } = await supabase
          .from("test_results")
          .insert(inserts, { count: "exact" });
        if (insErr) {
          // In current RLS, instructors cannot INSERT on behalf of students.
          // We'll surface a helpful message while keeping updates successful.
          setMessage(
            `อัปเดตข้อมูลเดิมสำเร็จ${
              updates.length ? ` (${updates.length} แถว)` : ""
            } แต่ไม่สามารถเพิ่มข้อมูลใหม่ได้ (${inserts.length} แถว) เนื่องจากนโยบาย RLS (ต้องอนุญาต Instructor ให้ INSERT).`
          );
        } else {
          inserted = count ?? inserts.length;
        }
      }

      if (!message) {
        setMessage(
          `บันทึกสำเร็จ: อัปเดต ${updates.length} แถว${
            inserted ? `, เพิ่ม ${inserted} แถว` : ""
          }`
        );
      }

      // Optimistically mark ids on rows where we inserted: refetch ids for accuracy (optional)
      if ((inserts.length ?? 0) > 0) {
        const { data: refreshed } = await supabase
          .from("test_results")
          .select("id,user_id")
          .eq("round_id", roundId)
          .in(
            "user_id",
            inserts.map((r) => r.user_id)
          );
        const idMap = new Map<string, string>();
        (refreshed ?? []).forEach((r) => idMap.set(r.user_id, r.id));
        setRows((prev) =>
          prev.map((r) =>
            idMap.has(r.user_id) ? { ...r, _id: idMap.get(r.user_id) } : r
          )
        );
      }
    } catch (err: any) {
      setError(err?.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Quick Entry</h1>
          <p className="text-xs text-gray-500">
            Class: {classId} • Round: {roundId}
          </p>
        </div>
        <button
          className="inline-flex items-center rounded-md bg-black px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-60"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "กำลังบันทึก..." : "บันทึกทั้งหมด"}
        </button>
      </header>

      <div className="overflow-x-auto rounded border">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className="px-3 py-2 text-left font-medium text-gray-700">
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                {r.getVisibleCells().map((c) => (
                  <td key={c.id} className="px-3 py-1.5 align-top">
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {message && (
        <div className="rounded-md bg-green-50 px-3 py-2 text-green-800 text-sm">{message}</div>
      )}
      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-red-800 text-sm">{error}</div>
      )}

      <p className="text-xs text-gray-500">
        Tips: ใช้ Tab/Enter เพื่อย้ายช่อง, Shift+Tab เพื่อย้อนกลับ, วางข้อมูล CSV/TSV ลงในคอลัมน์เพื่อเติมค่าแบบต่อเนื่อง
      </p>

      <div className="text-xs text-gray-500">
        Note on permissions: ด้วย RLS ปัจจุบัน instructor จะอัปเดตข้อมูลที่มีอยู่ได้ แต่การเพิ่มแถวใหม่ของนักเรียนอาจถูกบล็อก
        จำเป็นต้องเพิ่ม policy (INSERT) สำหรับ instructor หรือสร้าง API/SQL function แบบ security definer เพื่อรองรับการเพิ่มข้อมูลใหม่
        สำหรับรอบการทดสอบนี้.
      </div>
    </div>
  );
}

/*
Server-side usage example (in your page.tsx at the same route):

import { createServer } from "@/lib/supabase/server";
import QuickEntry from "./quick-entry";

export default async function Page({ params }: { params: { classId: string; roundId: string } }) {
  const supabase = createServer();
  const { data: enrolls } = await supabase
    .from("enrollments")
    .select("user_id, users!inner(student_code, name)")
    .eq("class_id", params.classId);

  const students = (enrolls ?? []).map((e: any) => ({
    user_id: e.user_id,
    student_code: e.users?.student_code ?? "",
    name: e.users?.name ?? "",
  }));

  const { data: initialResults } = await supabase
    .from("test_results")
    .select("id,user_id,height_cm,weight_kg,sit_reach_cm,grip_kg,chair60_count,step3min_count")
    .eq("round_id", params.roundId)
    .in("user_id", students.map(s => s.user_id));

  return <QuickEntry classId={params.classId} roundId={params.roundId} students={students} initialResults={initialResults ?? []} />;
}

*/