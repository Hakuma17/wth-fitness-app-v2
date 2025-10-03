// app/api/results/route.ts
import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase/server";

type Body = {
  round_id: string;
  height_cm?: number | null;
  weight_kg?: number | null;
  sit_reach_cm?: number | null;
  grip_kg?: number | null;
  chair60_count?: number | null;
  step3min_count?: number | null;
  notes?: string | null;
};

export async function POST(req: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.round_id || typeof body.round_id !== "string") {
    return NextResponse.json({ error: "round_id is required" }, { status: 400 });
  }

  // Basic numeric validation (server-side defense in depth)
  const toNumOrNull = (v: unknown) => (v === undefined || v === null ? null : Number(v));
  const payload = {
    user_id: user.id,
    round_id: body.round_id,
    height_cm: toNumOrNull(body.height_cm),
    weight_kg: toNumOrNull(body.weight_kg),
    sit_reach_cm: toNumOrNull(body.sit_reach_cm),
    grip_kg: toNumOrNull(body.grip_kg),
    chair60_count: body.chair60_count ?? null,
    step3min_count: body.step3min_count ?? null,
    notes: body.notes ?? null,
  };

  const { data, error } = await supabase
    .from("test_results")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}
