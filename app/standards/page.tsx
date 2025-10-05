"use client"
import { STANDARDS } from '@/domain/standards'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function StandardsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Standards (Read-only)</h1>
      {STANDARDS.map((s) => (
        <Card key={s.id}>
          <CardHeader>
            <CardTitle>{s.name_en} / {s.name_th}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-neutral-600 dark:text-neutral-300">Age/Sex-specific thresholds configured in code. Upload CSV to update in DB.</div>
          </CardContent>
        </Card>
      ))}
      <div className="card p-4">
        <div className="font-medium mb-2">Update from CSV (Instructor/Admin)</div>
        <input type="file" aria-label="CSV file" accept=".csv" />
        <div className="mt-2"><Button disabled>Upload (stub)</Button></div>
      </div>
    </div>
  )
}

