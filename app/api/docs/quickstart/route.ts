import { renderToStream } from '@react-pdf/renderer'
import { InstructorQuickstartPDF } from '@/templates/pdf/InstructorQuickstart'

export const runtime = 'nodejs'

export async function GET() {
  const stream = await renderToStream(<InstructorQuickstartPDF />)
  return new Response(stream as any, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="INSTRUCTOR_QUICKSTART.pdf"',
    },
  })
}

