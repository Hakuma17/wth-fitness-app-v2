# Admin Runbook

## Backups
- Enable automated daily backups in Supabase project settings.
- Manual: use the SQL editor to export schema and data snapshots before major changes.

## Restore
- Create a new project or clean target DB.
- Run `supabase/schema.sql` then `supabase/policies.sql`.
- Restore data with the most recent dump or `supabase/seed.sql` for demo content.

## Update Standards
- Preferred: edit `domain/standards.ts` then run `pnpm seed` to upsert into DB.
- Bulk CSV: prepare columns `(test_id,sex,age_min,age_max,min_value,max_value,rating,unit)` and import via Supabase table editor.

## Rotate Keys
- Generate new anon and service role keys in Supabase settings.
- Update Vercel environment variables and redeploy.

## Incident Checklist
- [ ] Confirm outage scope (web only or database)
- [ ] Check Vercel deploy and logs
- [ ] Check Supabase status and logs
- [ ] Rollback to previous deploy if needed
- [ ] Communicate ETA to instructors
