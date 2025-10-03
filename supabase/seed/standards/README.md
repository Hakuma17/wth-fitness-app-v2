# Standards Seed Data

This directory contains CSV files with fitness standards for various health metrics used in the WTH Fitness App.

## CSV Format

Each CSV file should have the following columns:

```
metric,gender,age_min,age_max,level,min_val,max_val
```

### Column Descriptions

- **metric**: The fitness metric name (e.g., `bmi`, `sit_reach`, `grip`, `chair60`, `step3min`)
- **gender**: Gender category (`male`, `female`, or `any` for gender-neutral standards)
- **age_min**: Minimum age for this standard (inclusive)
- **age_max**: Maximum age for this standard (inclusive)
- **level**: Performance level (`excellent`, `good`, `average`, `low`, `very_low`)
- **min_val**: Minimum value for this level (can be empty for no lower bound)
- **max_val**: Maximum value for this level (can be empty for no upper bound)

### Example

```csv
metric,gender,age_min,age_max,level,min_val,max_val
bmi,male,19,29,good,18.5,24.9
bmi,female,30,39,average,23,27.9
sit_reach,any,40,59,excellent,32,45
grip,male,19,29,good,35,50
```

## Metrics

The system recognizes these metrics:

- **bmi**: Body Mass Index (kg/m²)
- **sit_reach**: Sit and Reach flexibility test (cm)
- **grip**: Hand grip strength (kg)
- **chair60**: Chair stand test - number of stands in 60 seconds
- **step3min**: 3-minute step test - number of steps

## Gender Values

- `male`: Standards specific to males
- `female`: Standards specific to females
- `any`: Gender-neutral standards (used as fallback)

## Level Values

From best to worst performance:
1. `excellent`
2. `good`
3. `average`
4. `low`
5. `very_low`

## Importing Data

To import the standards data into the database:

```bash
npm run import:standards
```

Or with pnpm:

```bash
pnpm import:standards
```

### Requirements

The import script requires these environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (not the anon key!)

### Import Behavior

The import script uses **upsert** operations, which means:
- Running the import multiple times is safe (idempotent)
- Existing records with the same metric/gender/age/level will be updated
- New records will be inserted
- No duplicate records will be created

### Validation

The import script validates:
- Metric names must be one of: bmi, sit_reach, grip, chair60, step3min
- Gender must be: male, female, or any
- Level must be: excellent, good, average, low, or very_low
- Age ranges must have valid integers with age_min ≤ age_max
- Rows with invalid data are skipped with a warning

## Files in This Directory

- `bmi.csv`: Body Mass Index standards
- `sit_reach.csv`: Flexibility test standards
- `hand_grip.csv`: Grip strength standards (note: uses metric name "grip")
- `chair60.csv`: Chair stand test standards
- `step3min.csv`: 3-minute step test standards

## Notes

- All CSV files must be UTF-8 encoded
- The header row is optional but recommended for readability
- Empty values for min_val or max_val mean "no bound" in that direction
- Standards are typically age and gender-specific, but you can use "any" for gender to provide defaults
