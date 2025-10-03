// lib/standards.ts
// Utility functions for fitness standards calculations

/**
 * Computes BMI from weight (kg) and height (cm)
 * @param weightKg Weight in kilograms
 * @param heightCm Height in centimeters
 * @returns BMI value rounded to 1 decimal place, or null if inputs are invalid
 */
export function computeBMI(
  weightKg: number | null | undefined,
  heightCm: number | null | undefined
): number | null {
  if (
    !weightKg ||
    !heightCm ||
    weightKg <= 0 ||
    heightCm <= 0 ||
    !Number.isFinite(weightKg) ||
    !Number.isFinite(heightCm)
  ) {
    return null;
  }

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  
  // Round to 1 decimal place
  return Math.round(bmi * 10) / 10;
}

/**
 * Gets the fitness level for a given metric, gender, age, and value
 * @param standards Array of standards from the database
 * @param metric The metric name (bmi, sit_reach, grip, chair60, step3min)
 * @param gender User's gender (male, female, other)
 * @param age User's age in years
 * @param value The measured value
 * @returns The level (excellent, good, average, low, very_low) or null if not found
 */
export function getLevelForMetric(
  standards: Array<{
    metric: string;
    gender: string;
    age_min: number;
    age_max: number;
    level: string;
    min_val: number | null;
    max_val: number | null;
  }>,
  metric: string,
  gender: string,
  age: number,
  value: number | null
): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }

  // Filter standards for this metric and age range
  const applicable = standards.filter(
    (s) =>
      s.metric === metric &&
      age >= s.age_min &&
      age <= s.age_max
  );

  if (applicable.length === 0) {
    return null;
  }

  // Prefer exact gender match, fall back to "any"
  const genderMatches = applicable.filter((s) => s.gender === gender);
  const candidates = genderMatches.length > 0 ? genderMatches : applicable.filter((s) => s.gender === "any");

  if (candidates.length === 0) {
    return null;
  }

  // Find the level that matches the value range
  for (const standard of candidates) {
    const minVal = standard.min_val;
    const maxVal = standard.max_val;

    // Check if value falls within range
    const meetsMin = minVal === null || value >= minVal;
    const meetsMax = maxVal === null || value <= maxVal;

    if (meetsMin && meetsMax) {
      return standard.level;
    }
  }

  return null;
}
