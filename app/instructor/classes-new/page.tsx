'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { Download, Users, Search, Filter, Plus, ExternalLink, Copy, CheckCircle } from 'lucide-react'

interface ClassSection {
  id: string
  section_code: string
  section_name: string
  instructor_name: string
  semester: string
  academic_year: string
  subject: string
  class_code: string
  is_active: boolean
  created_at: string
}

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
  class_code: string
  created_at: string
}

interface TestResult {
  id: string
  student_id: string
  test_type: string
  completed: boolean
  score?: number
  assessment_level?: string
}

export default function InstructorClassesPage() {
  const [classes, setClasses] = useState<ClassSection[]>([])
  const [selectedClass, setSelectedClass] = useState<ClassSection | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedLink, setCopiedLink] = useState('')

  useEffect(() => {
    loadClasses()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      loadStudentsAndResults(selectedClass.class_code)
    }
  }, [selectedClass])

  const loadClasses = async () => {
    try {
      const supabase = createClient()
      
      const { data: classesData, error: classesError } = await supabase
        .from('class_sections')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (classesError) throw classesError

      setClasses(classesData || [])
      if (classesData && classesData.length > 0) {
        setSelectedClass(classesData[0])
      }
    } catch (error) {
      console.error('Error loading classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStudentsAndResults = async (classCode: string) => {
    try {
      const supabase = createClient()
      
      // โหลดข้อมูลนักศึกษาในกลุ่มเรียนนั้น
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('class_code', classCode)
        .order('student_number', { ascending: true })

      if (studentsError) throw studentsError

      // โหลดผลการทดสอบ
      const studentIds = studentsData?.map(s => s.id) || []
      const { data: resultsData, error: resultsError } = await supabase
        .from('test_results')
        .select('*')
        .in('student_id', studentIds)

      if (resultsError) throw resultsError

      setStudents(studentsData || [])
      setTestResults(resultsData || [])
    } catch (error) {
      console.error('Error loading students:', error)
    }
  }

  const getStudentTestProgress = (studentId: string) => {
    const studentTests = testResults.filter(result => result.student_id === studentId)
    const completedTests = studentTests.filter(test => test.completed)
    const totalTests = 5 // BMI, sit-reach, hand-grip, chair-stand, step-test
    
    return {
      completed: completedTests.length,
      total: totalTests,
      percentage: Math.round((completedTests.length / totalTests) * 100),
      tests: studentTests
    }
  }

  const getTestBadgeColor = (testType: string, completed: boolean) => {
    if (!completed) return 'bg-gray-200 text-gray-600'
    
    const colors: { [key: string]: string } = {
      'bmi': 'bg-blue-100 text-blue-700',
      'sit-reach': 'bg-green-100 text-green-700',
      'hand-grip': 'bg-purple-100 text-purple-700',
      'chair-stand': 'bg-orange-100 text-orange-700',
      'step-test': 'bg-red-100 text-red-700'
    }
    return colors[testType] || 'bg-gray-100 text-gray-700'
  }

  const getTestDisplayName = (testType: string) => {
    const names: { [key: string]: string } = {
      'bmi': 'BMI',
      'sit-reach': 'นั่งเอื้อม',
      'hand-grip': 'แรงมือ',
      'chair-stand': 'ลุกนั่ง',
      'step-test': 'ทดสอบหัวใจ'
    }
    return names[testType] || testType
  }

  const filteredStudents = students.filter(student => {
    const matchesSearch = searchTerm === '' || 
      student.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id.includes(searchTerm)
    
    return matchesSearch
  })

  const copyStudentLink = async (classCode: string) => {
    const link = `${window.location.origin}/student/join/${classCode}`
    try {
      await navigator.clipboard.writeText(link)
      setCopiedLink(classCode)
      setTimeout(() => setCopiedLink(''), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const exportToCSV = () => {
    if (!selectedClass) return
    
    const headers = [
      'เลขที่',
      'รหัสนักศึกษา', 
      'ชื่อ-นามสกุล',
      'ความคืบหน้า',
      'BMI',
      'นั่งก้มตัวไปข้างหน้า',
      'แรงบีบมือ',
      'ลุกนั่งจากเก้าอี้', 
      'ทดสอบการเต้นของหัวใจ'
    ]
    
    const csvData = filteredStudents.map(student => {
      const progress = getStudentTestProgress(student.id)
      const testStatus = ['bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test'].map(testType => {
        const test = progress.tests.find(t => t.test_type === testType)
        return test?.completed ? 'เสร็จสิ้น' : 'ยังไม่เสร็จ'
      })
      
      return [
        student.student_number,
        student.student_id,
        `${student.first_name} ${student.last_name}`,
        `${progress.completed}/${progress.total} (${Math.round((progress.completed/progress.total)*100)}%)`,
        ...testStatus
      ]
    })

    // ใช้ utility function ที่รองรับภาษาไทย
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    // เพิ่ม BOM (Byte Order Mark) สำหรับ UTF-8 เพื่อให้ Excel อ่านภาษาไทยได้
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${selectedClass.section_name}_progress_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">จัดการกลุ่มเรียน</h1>
            <p className="text-gray-600">ดูความคืบหน้าและผลการทดสอบของนักศึกษา</p>
          </div>
          <Link href="/instructor/create-class">
            <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <Plus className="w-4 h-4 mr-2" />
              สร้างกลุ่มเรียนใหม่
            </Button>
          </Link>
        </div>

        {/* เลือกกลุ่มเรียน */}
        <Card className="mb-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle>เลือกกลุ่มเรียน</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((classItem) => (
                <Card 
                  key={classItem.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedClass?.id === classItem.id 
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'bg-white hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedClass(classItem)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-gray-900">{classItem.subject}</h3>
                      <Badge>{classItem.section_name}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {classItem.instructor_name} | ภาคเรียนที่ {classItem.semester}/{classItem.academic_year}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          copyStudentLink(classItem.class_code)
                        }}
                        className="flex-1"
                      >
                        {copiedLink === classItem.class_code ? (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <Copy className="w-3 h-3 mr-1" />
                        )}
                        {copiedLink === classItem.class_code ? 'คัดลอกแล้ว' : 'คัดลอกลิงค์'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {classes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">ยังไม่มีกลุ่มเรียน</p>
                <Link href="/instructor/create-class">
                  <Button>สร้างกลุ่มเรียนแรก</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {selectedClass && (
          <>
            {/* สถิติรวม */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-8 w-8 text-blue-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">นักศึกษาทั้งหมด</p>
                      <p className="text-2xl font-bold text-gray-900">{filteredStudents.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">✓</span>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">เสร็จครบทุกการทดสอบ</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredStudents.filter(student => getStudentTestProgress(student.id).completed === 5).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <span className="text-yellow-600 font-bold">◐</span>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">ทดสอบบางส่วน</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredStudents.filter(student => {
                          const progress = getStudentTestProgress(student.id)
                          return progress.completed > 0 && progress.completed < 5
                        }).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                      <span className="text-red-600 font-bold">○</span>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">ยังไม่เริ่มทดสอบ</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {filteredStudents.filter(student => getStudentTestProgress(student.id).completed === 0).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ตัวกรองและค้นหา */}
            <Card className="mb-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="search">ค้นหา</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder="ชื่อ หรือ รหัสนักศึกษา"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="flex items-end">
                    <Button
                      onClick={exportToCSV}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      ส่งออก CSV
                    </Button>
                  </div>

                  <div className="flex items-end">
                    <Button
                      onClick={() => copyStudentLink(selectedClass.class_code)}
                      variant="outline"
                      className="w-full"
                    >
                      {copiedLink === selectedClass.class_code ? (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      ) : (
                        <ExternalLink className="w-4 h-4 mr-2" />
                      )}
                      {copiedLink === selectedClass.class_code ? 'คัดลอกลิงค์แล้ว' : 'ลิงค์สำหรับนักศึกษา'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* รายชื่อนักศึกษา */}
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>
                  {selectedClass.section_name} - {selectedClass.subject} ({filteredStudents.length} คน)
                </CardTitle>
                <CardDescription>
                  ความคืบหน้าการทดสอบของนักศึกษา เรียงตามเลขที่
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-600">เลขที่</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">รหัสนักศึกษา</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">ชื่อ-นามสกุล</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">ความคืบหน้า</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-600">การทดสอบ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => {
                        const progress = getStudentTestProgress(student.id)
                        return (
                          <tr 
                            key={student.id} 
                            className="border-b border-gray-100 hover:bg-gray-50"
                          >
                            <td className="py-3 px-4 font-medium">{student.student_number}</td>
                            <td className="py-3 px-4 text-blue-600 font-mono">{student.student_id}</td>
                            <td className="py-3 px-4">{student.first_name} {student.last_name}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${progress.percentage}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm text-gray-600">
                                  {progress.completed}/{progress.total}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                {['bmi', 'sit-reach', 'hand-grip', 'chair-stand', 'step-test'].map(testType => {
                                  const test = progress.tests.find(t => t.test_type === testType)
                                  const completed = test?.completed || false
                                  return (
                                    <Badge
                                      key={testType}
                                      className={`text-xs ${getTestBadgeColor(testType, completed)}`}
                                    >
                                      {getTestDisplayName(testType)}
                                    </Badge>
                                  )
                                })}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {filteredStudents.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-4">ยังไม่มีนักศึกษาในกลุ่มเรียนนี้</p>
                    <Button
                      onClick={() => copyStudentLink(selectedClass.class_code)}
                      variant="outline"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      แชร์ลิงค์ให้นักศึกษา
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}