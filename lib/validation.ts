import { z } from 'zod'

export const bmiSchema = z.object({
  heightCm: z.coerce.number().min(80).max(250),
  weightKg: z.coerce.number().min(20).max(300),
})

export const sitAndReachSchema = z.object({
  distanceCm: z.coerce.number().min(-50).max(100),
})

export const handGripSchema = z.object({
  gripKg: z.coerce.number().min(0).max(120),
})

export const chairStandSchema = z.object({
  reps: z.coerce.number().int().min(0).max(300),
})

export const stepTestSchema = z.object({
  recoveryBpm: z.coerce.number().int().min(0).max(300),
})

