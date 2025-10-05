import { NextRequest } from 'next/server'
import { renderToStream } from '@react-pdf/renderer'
import { ClassReport } from '@/templates/pdf/ClassReport'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const cls = searchParams.get('class') || 'WTH Demo'
  const doc = (
    <ClassReport
      className={cls}
      records={[
        { student: 'Student One', test: 'BMI', value: '22.4', rating: 'Good' },
        { student: 'Student Two', test: 'Grip', value: '28', rating: 'Fair' },
      ]}
    />
  )
  const stream = await renderToStream(doc)
  return new Response(stream as any, { headers: { 'Content-Type': 'application/pdf' } })
}

