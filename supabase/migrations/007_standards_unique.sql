-- 007_standards_unique.sql
-- Add unique index on standards table to ensure no duplicate entries
-- This allows for idempotent upsert operations

-- Drop existing index if it exists (in case of re-running migration)
drop index if exists idx_standards_unique;

-- Create unique index on the combination of metric, gender, age range, and level
-- This ensures that for any given metric/gender/age/level combination, 
-- there can only be one row defining the min/max values
create unique index idx_standards_unique on public.standards(
  metric,
  gender,
  age_min,
  age_max,
  level
);
