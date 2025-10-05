import { NextRequest } from 'next/server'
import { renderToStream } from '@react-pdf/renderer'
import { IndividualReport } from '@/templates/pdf/IndividualReport'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const name = searchParams.get('name') || 'Student'
  const doc = (
    <IndividualReport
      student={{ name }}
      records={[
        { test: 'BMI', value: '22.4 kg/m^2', rating: 'Good', date: new Date().toLocaleDateString() },
      ]}
    />
  )
  const stream = await renderToStream(doc)
  return new Response(stream as any, {
    headers: { 'Content-Type': 'application/pdf' },
  })
}

