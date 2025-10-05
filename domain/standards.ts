export type Sex = 'male' | 'female' | 'any'

export type Rating = 'Poor' | 'Fair' | 'Good' | 'Very Good' | 'Excellent'

export type TestId =
  | 'bmi'
  | 'sit_and_reach'
  | 'hand_grip'
  | 'chair_stand_60s'
  | 'step_test_3m'

export interface StandardRange {
  ageMin: number
  ageMax: number
  sex: Sex
  // thresholds: sorted ascending; unit depends on test
  thresholds: Array<{ min: number; max: number; rating: Rating }>
  unit: string
}

export interface TestStandard {
  id: TestId
  name_en: string
  name_th: string
  ranges: StandardRange[]
}

// IMPORTANT: Placeholder values for demo only. Replace with official 2019 Thai standards before production.
export const STANDARDS: TestStandard[] = [
  {
    id: 'bmi',
    name_en: 'Body Mass Index',
    name_th: 'ดัชนีมวลกาย',
    ranges: [
      {
        ageMin: 19,
        ageMax: 59,
        sex: 'any',
        unit: 'kg/m^2',
        thresholds: [
          { min: 0, max: 18.49, rating: 'Poor' }, // underweight
          { min: 18.5, max: 22.9, rating: 'Good' }, // normal (Thai)
          { min: 23, max: 24.9, rating: 'Fair' }, // overweight at risk
          { min: 25, max: 29.9, rating: 'Poor' }, // obese I
          { min: 30, max: 1000, rating: 'Poor' }, // obese II
        ],
      },
    ],
  },
  {
    id: 'sit_and_reach',
    name_en: 'Sit & Reach',
    name_th: 'นั่งงอตัววัดความอ่อนตัว',
    ranges: [
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'male',
        unit: 'cm',
        thresholds: [
          { min: -20, max: 19.9, rating: 'Poor' },
          { min: 20, max: 24.9, rating: 'Fair' },
          { min: 25, max: 29.9, rating: 'Good' },
          { min: 30, max: 34.9, rating: 'Very Good' },
          { min: 35, max: 200, rating: 'Excellent' },
        ],
      },
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'female',
        unit: 'cm',
        thresholds: [
          { min: -20, max: 22.9, rating: 'Poor' },
          { min: 23, max: 27.9, rating: 'Fair' },
          { min: 28, max: 32.9, rating: 'Good' },
          { min: 33, max: 37.9, rating: 'Very Good' },
          { min: 38, max: 200, rating: 'Excellent' },
        ],
      },
    ],
  },
  {
    id: 'hand_grip',
    name_en: 'Hand Grip Strength',
    name_th: 'แรงบีบมือ',
    ranges: [
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'male',
        unit: 'kg',
        thresholds: [
          { min: 0, max: 29.9, rating: 'Poor' },
          { min: 30, max: 39.9, rating: 'Fair' },
          { min: 40, max: 49.9, rating: 'Good' },
          { min: 50, max: 54.9, rating: 'Very Good' },
          { min: 55, max: 200, rating: 'Excellent' },
        ],
      },
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'female',
        unit: 'kg',
        thresholds: [
          { min: 0, max: 19.9, rating: 'Poor' },
          { min: 20, max: 24.9, rating: 'Fair' },
          { min: 25, max: 29.9, rating: 'Good' },
          { min: 30, max: 34.9, rating: 'Very Good' },
          { min: 35, max: 200, rating: 'Excellent' },
        ],
      },
    ],
  },
  {
    id: 'chair_stand_60s',
    name_en: '60-sec Chair Stand',
    name_th: 'ลุกนั่งเก้าอี้ 60 วินาที',
    ranges: [
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'male',
        unit: 'reps',
        thresholds: [
          { min: 0, max: 24, rating: 'Poor' },
          { min: 25, max: 29, rating: 'Fair' },
          { min: 30, max: 34, rating: 'Good' },
          { min: 35, max: 39, rating: 'Very Good' },
          { min: 40, max: 300, rating: 'Excellent' },
        ],
      },
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'female',
        unit: 'reps',
        thresholds: [
          { min: 0, max: 21, rating: 'Poor' },
          { min: 22, max: 26, rating: 'Fair' },
          { min: 27, max: 31, rating: 'Good' },
          { min: 32, max: 36, rating: 'Very Good' },
          { min: 37, max: 300, rating: 'Excellent' },
        ],
      },
    ],
  },
  {
    id: 'step_test_3m',
    name_en: '3-min Step Test (Recovery HR)',
    name_th: 'ก้าวขึ้นลง 3 นาที (ชีพจรฟื้นตัว)',
    ranges: [
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'male',
        unit: 'bpm',
        thresholds: [
          { min: 0, max: 90, rating: 'Excellent' }, // lower bpm is better
          { min: 91, max: 100, rating: 'Very Good' },
          { min: 101, max: 110, rating: 'Good' },
          { min: 111, max: 120, rating: 'Fair' },
          { min: 121, max: 300, rating: 'Poor' },
        ],
      },
      {
        ageMin: 19,
        ageMax: 29,
        sex: 'female',
        unit: 'bpm',
        thresholds: [
          { min: 0, max: 95, rating: 'Excellent' },
          { min: 96, max: 105, rating: 'Very Good' },
          { min: 106, max: 115, rating: 'Good' },
          { min: 116, max: 125, rating: 'Fair' },
          { min: 126, max: 300, rating: 'Poor' },
        ],
      },
    ],
  },
]

export function evaluate(testId: TestId, value: number, age: number, sex: Sex): Rating | null {
  const std = STANDARDS.find((s) => s.id === testId)
  if (!std) return null
  const range = std.ranges.find((r) => age >= r.ageMin && age <= r.ageMax && (r.sex === sex || r.sex === 'any'))
  if (!range) return null
  const match = range.thresholds.find((t) => value >= t.min && value <= t.max)
  return match?.rating ?? null
}

