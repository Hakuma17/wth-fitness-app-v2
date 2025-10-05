"use client"
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { handGripSchema } from '@/lib/validation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { evaluateByStandard } from '@/domain/fitness'

type FormValues = typeof handGripSchema._type

export default function HandGripPage() {
  const form = useForm<FormValues>({
    resolver: zodResolver(handGripSchema),
    defaultValues: { gripKg: 40 },
  })
  const values = form.watch()
  const rating = evaluateByStandard('hand_grip', values.gripKg ?? 0, 21, 'male')
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">Hand Grip Strength</h1>
      <Card>
        <CardHeader>
          <CardTitle>Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="grip">Grip (kg)</Label>
            <Input id="grip" type="number" step="0.1" {...form.register('gripKg', { valueAsNumber: true })} />
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" onClick={() => form.trigger()}>Save</Button>
            <Badge variant={rating === 'Good' || rating === 'Very Good' || rating === 'Excellent' ? 'success' : rating === 'Fair' ? 'warn' : 'error'}>
              {rating ?? '—'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

