// scripts/import-standards.ts
// ESM/tsx-compatible Node script to import standards CSVs into public.standards

import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

type Row = {
  metric: string;
  gender: string;
  age_min: number;
  age_max: number;
  level: string;
  min_val: number | null;
  max_val: number | null;
};

const REQUIRED_METRICS = new Set(["bmi", "sit_reach", "grip", "chair60", "step3min"]);
const GENDERS = new Set(["male", "female", "any"]);
const LEVELS = new Set(["excellent", "good", "average", "low", "very_low"]);

function parseNumber(v: string): number | null {
  if (v === "" || v === undefined || v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function parseCsv(content: string): Row[] {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  // drop header if present
  const [first, ...rest] = lines;
  const header = first.trim().toLowerCase();
  const hasHeader = header.startsWith("metric,gender,age_min,age_max,level,min_val,max_val");
  const rows = hasHeader ? rest : lines;

  const out: Row[] = [];
  for (const line of rows) {
    const parts = line.split(",").map((s) => s.trim());
    if (parts.length !== 7) {
      console.warn("Skipping invalid row (wrong column count):", line);
      continue;
    }
    const [metric, gender, age_min_s, age_max_s, level, min_val_s, max_val_s] = parts;

    const age_min = parseInt(age_min_s, 10);
    const age_max = parseInt(age_max_s, 10);
    const min_val = parseNumber(min_val_s);
    const max_val = parseNumber(max_val_s);

    if (!REQUIRED_METRICS.has(metric)) {
      console.warn("Skipping row with unknown metric:", line);
      continue;
    }
    if (!GENDERS.has(gender)) {
      console.warn("Skipping row with invalid gender:", line);
      continue;
    }
    if (!LEVELS.has(level)) {
      console.warn("Skipping row with invalid level:", line);
      continue;
    }
    if (!Number.isInteger(age_min) || !Number.isInteger(age_max) || age_min > age_max) {
      console.warn("Skipping row with invalid ages:", line);
      continue;
    }

    out.push({ metric, gender, age_min, age_max, level, min_val, max_val });
  }
  return out;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Missing env: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const seedDir = path.resolve("supabase/seed/standards");
  const files = fs.readdirSync(seedDir).filter((f) => f.endsWith(".csv"));
  if (files.length === 0) {
    console.log("No CSV files found in:", seedDir);
    return;
  }

  console.log(`Found ${files.length} CSV file(s). Starting import...`);
  let total = 0;
  for (const file of files) {
    const filePath = path.join(seedDir, file);
    const content = fs.readFileSync(filePath, "utf8");
    const rows = parseCsv(content);
    console.log(`Parsed ${rows.length} rows from ${file}`);
    if (rows.length === 0) continue;

    // Insert in chunks with upsert to be idempotent
    const chunkSize = 500;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const { error, count } = await supabase
        .from("standards")
        .upsert(chunk, { 
          onConflict: "metric,gender,age_min,age_max,level",
          count: "exact" 
        });
      if (error) {
        console.error(`Error upserting chunk from ${file}:`, error.message);
        process.exitCode = 1;
        continue;
      }
      total += count ?? chunk.length;
      console.log(`Upserted ${count ?? chunk.length} row(s) from ${file}`);
    }
  }
  console.log(`Import complete. Total rows inserted: ${total}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
