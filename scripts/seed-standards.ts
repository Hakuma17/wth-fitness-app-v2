import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { STANDARDS } from '../domain/standards'

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  if (!url || !key) {
    console.error('Missing Supabase envs')
    process.exit(1)
  }
  const sb = createClient(url, key)
  for (const test of STANDARDS) {
    // ensure test
    await sb.from('tests').upsert({ id: test.id, name_en: test.name_en, name_th: test.name_th, unit: test.ranges[0]?.unit ?? '' })
    // standards
    const rows = test.ranges.flatMap((r) =>
      r.thresholds.map((t) => ({
        test_id: test.id,
        sex: r.sex,
        age_min: r.ageMin,
        age_max: r.ageMax,
        min_value: t.min,
        max_value: t.max,
        rating: t.rating,
        unit: r.unit,
      })),
    )
    if (rows.length) {
      await sb.from('standards').upsert(rows, { onConflict: 'test_id,sex,age_min,age_max,min_value,max_value' })
    }
  }
  console.log('Seeded standards from domain config.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
