// app/api/export/route.ts
import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase/server";
import { toCSV } from "@/lib/csv";
import { computeBMI } from "@/lib/standards";

// Force dynamic rendering to respect session and RLS
export const dynamic = "force-dynamic";

type ExportRow = {
  student_code: string;
  name: string;
  gender: string;
  dob: string;
  round_label: string;
  test_date: string;
  height_cm: string;
  weight_kg: string;
  bmi: string;
  sit_reach_cm: string;
  grip_kg: string;
  chair60_count: string;
  step3min_count: string;
  notes: string;
};

export async function GET(req: Request) {
  const supabase = await createServer();

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse query parameters
  const { searchParams } = new URL(req.url);
  const roundId = searchParams.get("round_id");
  const classId = searchParams.get("class_id");

  if (!roundId && !classId) {
    return NextResponse.json(
      { error: "Missing required parameter: round_id or class_id" },
      { status: 400 }
    );
  }

  try {
    let rounds: Array<{ id: string; label: string; test_date: string }> = [];

    if (roundId) {
      // Fetch specific round
      const { data, error } = await supabase
        .from("test_rounds")
        .select("id, label, test_date")
        .eq("id", roundId)
        .single();

      if (error) throw error;
      if (!data) {
        return NextResponse.json({ error: "Round not found" }, { status: 404 });
      }
      rounds = [data];
    } else if (classId) {
      // Fetch all rounds for the class
      const { data, error } = await supabase
        .from("test_rounds")
        .select("id, label, test_date")
        .eq("class_id", classId)
        .order("test_date", { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) {
        return NextResponse.json(
          { error: "No rounds found for this class" },
          { status: 404 }
        );
      }
      rounds = data;
    }

    // Collect all round IDs
    const roundIds = rounds.map((r) => r.id);

    // Fetch test results with user information
    const { data: results, error: resultsError } = await supabase
      .from("test_results")
      .select(
        `
        user_id,
        round_id,
        height_cm,
        weight_kg,
        sit_reach_cm,
        grip_kg,
        chair60_count,
        step3min_count,
        notes,
        users!inner(student_code, name, gender, dob)
      `
      )
      .in("round_id", roundIds);

    if (resultsError) throw resultsError;

    // Transform data for CSV
    const exportData: ExportRow[] = (results || []).map((result) => {
      const round = rounds.find((r) => r.id === result.round_id);
      const users = result.users as { student_code?: string; name?: string; gender?: string; dob?: string } | null;
      const bmi = computeBMI(result.weight_kg, result.height_cm);

      return {
        student_code: users?.student_code || "",
        name: users?.name || "",
        gender: users?.gender || "",
        dob: users?.dob || "",
        round_label: round?.label || "",
        test_date: round?.test_date || "",
        height_cm: result.height_cm?.toString() || "",
        weight_kg: result.weight_kg?.toString() || "",
        bmi: bmi !== null ? bmi.toFixed(1) : "",
        sit_reach_cm: result.sit_reach_cm?.toString() || "",
        grip_kg: result.grip_kg?.toString() || "",
        chair60_count: result.chair60_count?.toString() || "",
        step3min_count: result.step3min_count?.toString() || "",
        notes: result.notes || "",
      };
    });

    // Generate CSV
    const csv = toCSV(exportData, [
      "student_code",
      "name",
      "gender",
      "dob",
      "round_label",
      "test_date",
      "height_cm",
      "weight_kg",
      "bmi",
      "sit_reach_cm",
      "grip_kg",
      "chair60_count",
      "step3min_count",
      "notes",
    ]);

    // Create filename
    const timestamp = new Date().toISOString().split("T")[0];
    const filename = roundId
      ? `round_${roundId.slice(0, 8)}_${timestamp}.csv`
      : `class_${classId!.slice(0, 8)}_${timestamp}.csv`;

    // Return CSV with proper headers
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
