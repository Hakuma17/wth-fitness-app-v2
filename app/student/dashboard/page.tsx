"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { supabaseBrowser } from '@/lib/supabase'
import { toast } from 'sonner'

interface StudentData {
  student_id: string
  first_name: string
  last_name: string
  student_number: number
  section: string
  semester: string
  academic_year: string
}

interface TestResult {
  test_type: string
  completed: boolean
  score?: number
  created_at: string
}

export default function StudentDashboard() {
  const router = useRouter()
  const [student, setStudent] = useState<StudentData | null>(null)
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStudentData()
  }, [])

  const loadStudentData = async () => {
    try {
      // ตรวจสอบ session จาก localStorage
      const sessionData = localStorage.getItem('studentSession')
      if (!sessionData) {
        router.push('/student/login')
        return
      }

      const session = JSON.parse(sessionData)
      
      // Load student profile (ใช้ student_id ที่เป็น string)
      const { data: studentData, error: studentError } = await supabaseBrowser()
        .from('students')
        .select('*')
        .eq('student_id', session.studentId)
        .single()

      if (studentError) {
        if (studentError.code === 'PGRST116') {
          // Student not found, redirect to login
          router.push('/student/login')
          return
        }
        throw studentError
      }

      setStudent(studentData)

      // Load test results (ใช้ student.id ที่เป็น UUID)
      const { data: resultsData, error: resultsError } = await supabaseBrowser()
        .from('test_results')
        .select('*')
        .eq('student_id', studentData.id)

      if (resultsError) {
        console.error('Error loading test results:', resultsError)
      } else {
        setTestResults(resultsData || [])
      }
    } catch (error) {
      console.error('Error loading student data:', error)
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล')
    } finally {
      setLoading(false)
    }
  }

  const tests = [
    {
      id: 'bmi',
      title: 'ดัชนีมวลกาย (BMI)',
      description: 'การคำนวณดัชนีมวลกายเพื่อประเมินสัดส่วนร่างกาย',
      href: '/tests/bmi',
      icon: '📊',
      color: 'bg-red-100 text-red-600'
    },
    {
      id: 'sit-reach',
      title: 'นั่งก้มตัวไปข้างหน้า',
      description: 'การทดสอบความยืดหยุ่นของกล้ามเนื้อ',
      href: '/tests/sit-and-reach-new',
      icon: '🤸',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      id: 'hand-grip',
      title: 'แรงบีบมือ',
      description: 'การทดสอบความแข็งแรงของกล้ามเนื้อมือ',
      href: '/tests/hand-grip-new',
      icon: '✊',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      id: 'chair-stand',
      title: 'ยืนนั่งจากเก้าอี้',
      description: 'การทดสอบความแข็งแรงของกล้ามเนื้อขาส่วนล่าง',
      href: '/tests/chair-stand-new',
      icon: '🪑',
      color: 'bg-green-100 text-green-600'
    },
    {
      id: 'step-test',
      title: 'ทดสอบก้าวขึ้นลง',
      description: 'การทดสอบความแข็งแรงของระบบหัวใจและหลอดเลือด',
      href: '/tests/step-test-new',
      icon: '❤️',
      color: 'bg-blue-100 text-blue-600'
    }
  ]

  const getTestStatus = (testId: string) => {
    return testResults.find(result => result.test_type === testId)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 mb-4">ไม่พบข้อมูลนักศึกษา</p>
          <Button onClick={() => router.push('/student/login')}>
            เข้าสู่ระบบ
          </Button>
        </div>
      </div>
    )
  }

  const handleLogout = () => {
    localStorage.removeItem('studentSession')
    router.push('/student/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Student Info Card */}
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold">
                    ยินดีต้อนรับ, {student.first_name} {student.last_name}
                  </CardTitle>
                  <CardDescription className="text-blue-100 text-base mt-2">
                    รหัสนักศึกษา: {student.student_id} | เลขที่: {student.student_number} | กลุ่มเรียน: {student.section}
                  </CardDescription>
                </div>
                <div className="text-right space-y-2">
                  <p className="text-blue-100 text-sm">ภาคการศึกษา {student.semester}/{student.academic_year}</p>
                  <Button 
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    className="bg-white/20 text-white border-white/30 hover:bg-white/30"
                  >
                    ออกจากระบบ
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {testResults.filter(r => r.completed).length}
                  </div>
                  <div className="text-sm text-green-700">การทดสอบที่เสร็จแล้ว</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {tests.length - testResults.filter(r => r.completed).length}
                  </div>
                  <div className="text-sm text-orange-700">การทดสอบที่รอดำเนินการ</div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {Math.round((testResults.filter(r => r.completed).length / tests.length) * 100)}%
                  </div>
                  <div className="text-sm text-blue-700">ความคืบหน้าโดยรวม</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tests Grid */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800">แบบทดสอบสมรรถภาพทางกาย</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tests.map((test) => {
                const testStatus = getTestStatus(test.id)
                const isCompleted = testStatus?.completed || false
                
                return (
                  <Card key={test.id} className="hover:shadow-lg transition-shadow duration-300 border-2 hover:border-blue-200">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${test.color} text-2xl`}>
                          {test.icon}
                        </div>
                        <Badge variant={isCompleted ? 'default' : 'warn'} className="ml-2">
                          {isCompleted ? 'เสร็จแล้ว' : 'รอดำเนินการ'}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg mt-3">{test.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {test.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex gap-2">
                        {!isCompleted ? (
                          <Link 
                            href={test.href}
                            className="flex-1 inline-flex items-center justify-center rounded-md bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-200"
                          >
                            เริ่มทดสอบ
                          </Link>
                        ) : (
                          <>
                            <Link 
                              href={test.href}
                              className="flex-1 inline-flex items-center justify-center rounded-md bg-green-600 hover:bg-green-700 px-4 py-2 text-sm font-medium text-white transition-colors duration-200"
                            >
                              ดูผลลัพธ์
                            </Link>
                            <Link 
                              href={test.href}
                              className="inline-flex items-center justify-center rounded-md border border-gray-300 hover:bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200"
                            >
                              ทดสอบใหม่
                            </Link>
                          </>
                        )}
                      </div>
                      {isCompleted && testStatus?.score && (
                        <div className="mt-3 p-3 bg-green-50 rounded-lg">
                          <div className="text-sm text-green-700">
                            คะแนนล่าสุด: <span className="font-semibold">{testStatus.score}</span>
                          </div>
                          <div className="text-xs text-green-600">
                            ทดสอบเมื่อ: {new Date(testStatus.created_at).toLocaleDateString('th-TH')}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Results Summary */}
          {testResults.length > 0 && (
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="text-xl">สรุปผลการประเมิน</CardTitle>
                <CardDescription>
                  ผลการทดสอบสมรรถภาพทางกายของคุณ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <Link 
                    href="/student/results"
                    className="inline-flex items-center justify-center rounded-md bg-indigo-600 hover:bg-indigo-700 px-6 py-3 text-base font-medium text-white transition-colors duration-200"
                  >
                    ดูผลการประเมินแบบละเอียด
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}