"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { supabaseBrowser } from '@/lib/supabase'
import { toast } from 'sonner'

interface Student {
  id: string
  student_id: string
  first_name: string
  last_name: string
  student_number: number
  section: string
  semester: string
  academic_year: string
  email: string
}

interface TestResult {
  test_type: string
  completed: boolean
  score?: number
  created_at: string
}

export default function InstructorClassesPage() {
  const router = useRouter()
  const [students, setStudents] = useState<Student[]>([])
  const [testResults, setTestResults] = useState<{[key: string]: TestResult[]}>({})
  const [loading, setLoading] = useState(true)
  const [selectedSection, setSelectedSection] = useState('01')
  const [selectedSemester, setSemester] = useState('1')
  const [selectedYear, setSelectedYear] = useState('2567')

  useEffect(() => {
    // Check admin session
    const adminSession = localStorage.getItem('admin_session')
    if (!adminSession) {
      router.push('/admin/login')
      return
    }
    loadClassData()
  }, [selectedSection, selectedSemester, selectedYear, router])

  const loadClassData = async () => {
    setLoading(true)
    try {
      // Load students by section
      const { data: studentsData, error: studentsError } = await supabaseBrowser()
        .from('students')
        .select('*')
        .eq('section', selectedSection)
        .eq('semester', selectedSemester)
        .eq('academic_year', selectedYear)
        .order('student_number')

      if (studentsError) {
        throw studentsError
      }

      setStudents(studentsData || [])

      // Load test results for all students
      if (studentsData && studentsData.length > 0) {
        const studentIds = studentsData.map(s => s.id)
        const { data: resultsData, error: resultsError } = await supabaseBrowser()
          .from('test_results')
          .select('*')
          .in('student_id', studentIds)

        if (resultsError) {
          console.error('Error loading test results:', resultsError)
        }

        // Group results by student_id
        const resultsByStudent: {[key: string]: TestResult[]} = {}
        resultsData?.forEach(result => {
          if (!resultsByStudent[result.student_id]) {
            resultsByStudent[result.student_id] = []
          }
          resultsByStudent[result.student_id].push(result)
        })

        setTestResults(resultsByStudent)
      }
    } catch (error) {
      console.error('Error loading class data:', error)
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล')
    } finally {
      setLoading(false)
    }
  }

  const getCompletionStats = (studentId: string) => {
    const results = testResults[studentId] || []
    const completed = results.filter(r => r.completed).length
    const total = 5 // Total number of tests
    return { completed, total, percentage: Math.round((completed / total) * 100) }
  }

  const exportToCSV = () => {
    const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'เลขที่', 'BMI', 'นั่งก้ม', 'บีบมือ', 'ยืนนั่ง', 'ก้าวขึ้นลง', 'ความคืบหน้า']
    const rows = students.map(student => {
      const results = testResults[student.id] || []
      const tests = ['bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test']
      const testStatus = tests.map(testType => {
        const result = results.find(r => r.test_type === testType)
        return result?.completed ? 'เสร็จ' : 'ยังไม่เสร็จ'
      })
      const stats = getCompletionStats(student.id)
      
      return [
        student.student_id,
        `${student.first_name} ${student.last_name}`,
        student.student_number.toString(),
        ...testStatus,
        `${stats.completed}/${stats.total} (${stats.percentage}%)`
      ]
    })

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `fitness-report-${selectedSection}-${selectedSemester}-${selectedYear}.csv`
    link.click()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl font-bold">จัดการชั้นเรียน - ระบบประเมินสมรรถภาพทางกาย</CardTitle>
                  <CardDescription className="text-green-100">
                    ดูและจัดการข้อมูลการทดสอบของนักศึกษาในแต่ละกลุ่มเรียน
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    localStorage.removeItem('admin_session')
                    router.push('/')
                  }}
                  className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                >
                  ออกจากระบบ
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div className="space-y-2">
                  <Label htmlFor="section">กลุ่มเรียน</Label>
                  <select
                    id="section"
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="01">01</option>
                    <option value="02">02</option>
                    <option value="03">03</option>
                    <option value="04">04</option>
                    <option value="05">05</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="semester">ภาคการศึกษา</Label>
                  <select
                    id="semester"
                    value={selectedSemester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3 (ฤดูร้อน)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year">ปีการศึกษา</Label>
                  <select
                    id="year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="2567">2567</option>
                    <option value="2568">2568</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button onClick={exportToCSV} disabled={students.length === 0} className="w-full bg-green-600 hover:bg-green-700">
                    ส่งออกข้อมูล CSV
                  </Button>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">{students.length}</div>
                  <div className="text-sm text-blue-700">นักศึกษาทั้งหมด</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {students.filter(s => getCompletionStats(s.id).completed === 5).length}
                  </div>
                  <div className="text-sm text-green-700">ทดสอบครบทั้ง 5 แบบ</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {students.filter(s => {
                      const stats = getCompletionStats(s.id)
                      return stats.completed > 0 && stats.completed < 5
                    }).length}
                  </div>
                  <div className="text-sm text-orange-700">ทดสอบไม่ครบ</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {students.filter(s => getCompletionStats(s.id).completed === 0).length}
                  </div>
                  <div className="text-sm text-red-700">ยังไม่เริ่มทดสอบ</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Students List */}
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle>รายชื่อนักศึกษา กลุ่มเรียน {selectedSection}</CardTitle>
              <CardDescription>
                ภาคการศึกษา {selectedSemester}/{selectedYear}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {students.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">ไม่พบข้อมูลนักศึกษาในกลุ่มเรียนนี้</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">เลขที่</th>
                        <th className="text-left py-3 px-4">รหัสนักศึกษา</th>
                        <th className="text-left py-3 px-4">ชื่อ-นามสกุล</th>
                        <th className="text-center py-3 px-4">BMI</th>
                        <th className="text-center py-3 px-4">นั่งก้ม</th>
                        <th className="text-center py-3 px-4">บีบมือ</th>
                        <th className="text-center py-3 px-4">ยืนนั่ง</th>
                        <th className="text-center py-3 px-4">ก้าวขึ้นลง</th>
                        <th className="text-center py-3 px-4">ความคืบหน้า</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => {
                        const results = testResults[student.id] || []
                        const tests = ['bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test']
                        const stats = getCompletionStats(student.id)
                        
                        return (
                          <tr key={student.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium">{student.student_number}</td>
                            <td className="py-3 px-4">{student.student_id}</td>
                            <td className="py-3 px-4">
                              <div>
                                <div className="font-medium">{student.first_name} {student.last_name}</div>
                                <div className="text-sm text-gray-500">{student.email}</div>
                              </div>
                            </td>
                            {tests.map(testType => {
                              const result = results.find(r => r.test_type === testType)
                              return (
                                <td key={testType} className="py-3 px-4 text-center">
                                  <Badge variant={result?.completed ? 'success' : 'error'}>
                                    {result?.completed ? '✓' : '✗'}
                                  </Badge>
                                </td>
                              )
                            })}
                            <td className="py-3 px-4 text-center">
                              <div className="space-y-1">
                                <div className="text-sm font-medium">
                                  {stats.completed}/{stats.total}
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${
                                      stats.percentage === 100 ? 'bg-green-500' :
                                      stats.percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${stats.percentage}%` }}
                                  ></div>
                                </div>
                                <div className="text-xs text-gray-500">{stats.percentage}%</div>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}