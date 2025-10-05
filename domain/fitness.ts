import type { Rating, Sex, TestId } from './standards'
import { evaluate } from './standards'

export function bmiValue(heightCm: number, weightKg: number) {
  const h = heightCm / 100
  const v = +(weightKg / (h * h)).toFixed(2)
  return v
}

export function bmiStatusThai(value: number): Rating {
  // Map BMI to coarse rating per Thai cut-offs (placeholder mapping)
  if (value < 18.5) return 'Poor'
  if (value < 23) return 'Good'
  if (value < 25) return 'Fair'
  if (value < 30) return 'Poor'
  return 'Poor'
}

export function evaluateByStandard(testId: TestId, value: number, age: number, sex: Sex): Rating | null {
  return evaluate(testId, value, age, sex)
}

