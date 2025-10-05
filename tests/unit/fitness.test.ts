import { describe, expect, it } from 'vitest'
import { bmiValue, bmiStatusThai, evaluateByStandard } from '@/domain/fitness'

describe('BMI', () => {
  it('calculates bmi', () => {
    expect(bmiValue(170, 68)).toBeCloseTo(23.53, 2)
  })
  it('maps to Thai status', () => {
    expect(bmiStatusThai(22.0)).toBe('Good')
    expect(bmiStatusThai(24.0)).toBe('Fair')
    expect(bmiStatusThai(31.0)).toBe('Poor')
  })
})

describe('Standards evaluate', () => {
  it('rates sit & reach', () => {
    const r = evaluateByStandard('sit_and_reach', 28, 21, 'male')
    expect(r).toBeTruthy()
  })
})

