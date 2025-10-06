/**
 * Utility functions for CSV export with Thai language support
 */

export interface CSVExportOptions {
  filename: string
  headers: string[]
  data: (string | number)[][]
  includeTimestamp?: boolean
}

/**
 * Export data to CSV file with UTF-8 BOM for Thai language support
 * This ensures that Excel and other applications can properly display Thai characters
 */
export function exportToCSV(options: CSVExportOptions) {
  const { filename, headers, data, includeTimestamp = false } = options

  // สร้าง CSV content
  const csvContent = [headers, ...data]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n')

  // เพิ่ม BOM (Byte Order Mark) สำหรับ UTF-8 เพื่อให้ Excel อ่านภาษาไทยได้ถูกต้อง
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })

  // สร้างชื่อไฟล์
  const timestamp = includeTimestamp
    ? `_${new Date().toISOString().split('T')[0]}`
    : ''
  const finalFilename = `${filename}${timestamp}.csv`

  // ดาวน์โหลดไฟล์
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = finalFilename
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()

  // ล้างข้อมูล
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Export fitness test results to CSV
 */
export function exportFitnessResultsToCSV(
  students: any[],
  testResults: Record<string, any[]>,
  classInfo: { section: string; semester: string; year: string },
) {
  const headers = [
    'รหัสนักศึกษา',
    'ชื่อ-นามสกุล',
    'เลขที่',
    'BMI',
    'นั่งก้มตัวไปข้างหน้า',
    'แรงบีบมือ',
    'ลุกนั่งจากเก้าอี้',
    'ทดสอบการเต้นของหัวใจ',
    'ความคืบหน้า (%)',
  ]

  const data = students.map((student) => {
    const results = testResults[student.id] || []
    const tests = ['bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test']

    const testStatus = tests.map((testType) => {
      const result = results.find((r) => r.test_type === testType)
      return result?.completed ? 'เสร็จสิ้น' : 'ยังไม่เสร็จ'
    })

    const completed = results.filter((r) => r.completed).length
    const total = 5
    const percentage = Math.round((completed / total) * 100)

    return [
      student.student_id,
      `${student.first_name} ${student.last_name}`,
      student.student_number,
      ...testStatus,
      `${completed}/${total} (${percentage}%)`,
    ]
  })

  exportToCSV({
    filename: `fitness-report-${classInfo.section}-${classInfo.semester}-${classInfo.year}`,
    headers,
    data,
    includeTimestamp: true,
  })
}

/**
 * Export individual student progress to CSV
 */
export function exportStudentProgressToCSV(student: any, testResults: any[]) {
  const headers = [
    'การทดสอบ',
    'สถานะ',
    'คะแนน',
    'ระดับการประเมิน',
    'วันที่ทดสอบ',
    'หมายเหตุ',
  ]

  const testNames = {
    bmi: 'ดัชนีมวลกาย (BMI)',
    'sit-reach': 'นั่งก้มตัวไปข้างหน้า',
    'hand-grip': 'แรงบีบมือ',
    'chair-stand': 'ลุกนั่งจากเก้าอี้',
    'step-test': 'ทดสอบการเต้นของหัวใจ',
  }

  const data = testResults.map((result) => [
    testNames[result.test_type as keyof typeof testNames] || result.test_type,
    result.completed ? 'เสร็จสิ้น' : 'ยังไม่เสร็จ',
    result.score || '-',
    result.assessment_level || '-',
    result.updated_at
      ? new Date(result.updated_at).toLocaleDateString('th-TH')
      : '-',
    result.notes || '-',
  ])

  exportToCSV({
    filename: `student-progress-${student.student_id}-${student.first_name}-${student.last_name}`,
    headers,
    data,
    includeTimestamp: true,
  })
}
