export type AgeBracket = { min: number; max: number }

export function ageFromDOB(dob: string | Date): number {
  const d = new Date(dob)
  const diff = Date.now() - d.getTime()
  const ageDate = new Date(diff)
  return Math.abs(ageDate.getUTCFullYear() - 1970)
}

export const AGE_BRACKETS: AgeBracket[] = [
  { min: 19, max: 29 },
  { min: 30, max: 39 },
  { min: 40, max: 49 },
  { min: 50, max: 59 },
]

export function findBracket(age: number): AgeBracket | null {
  return AGE_BRACKETS.find((b) => age >= b.min && age <= b.max) ?? null
}

