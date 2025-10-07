'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { sendEmail, generatePasswordResetEmail } from '@/lib/email'
import { Mail, Lock, User, BookOpen } from 'lucide-react'

export default function JoinClassPage() {
  const params = useParams()
  const router = useRouter()
  const classCode = params.classCode as string

  const [classInfo, setClassInfo] = useState<any>(null)
  const [step, setStep] = useState(1) // 1: กรอกข้อมูล, 2: รอรหัสผ่าน, 3: เข้าสู่ระบบ
  const [loading, setLoading] = useState(false)
  const [studentData, setStudentData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    studentNumber: '',
  })
  const [verificationCode, setVerificationCode] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')

  useEffect(() => {
    loadClassInfo()
  }, [classCode])

  const loadClassInfo = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('class_sections')
        .select('*')
        .eq('class_code', classCode)
        .eq('is_active', true)
        .single()

      if (error || !data) {
        alert('ไม่พบกลุ่มเรียนหรือลิงค์หมดอายุ')
        return
      }

      setClassInfo(data)
    } catch (error) {
      console.error('Error loading class info:', error)
      alert('เกิดข้อผิดพลาดในการโหลดข้อมูลกลุ่มเรียน')
    }
  }

  const handleSubmitStudentInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // สร้างรหัสผ่านแบบสุ่ม 6 หลัก
      const code = Math.random().toString(36).substring(2, 8).toUpperCase()
      setGeneratedCode(code)

      // สร้างอีเมล์จากรหัสนักศึกษา
      const email = `${studentData.studentId}@mail.rmutt.ac.th`

      // ส่งอีเมล์ด้วยรหัสผ่าน
      const emailContent = generatePasswordResetEmail(
        `${studentData.firstName} ${studentData.lastName}`,
        studentData.studentId,
        code,
        classInfo.subject,
      )

      const emailSent = await sendEmail({
        to: email,
        subject: `รหัสผ่านเข้าระบบ ${classInfo.subject} - WTH Fitness App`,
        html: emailContent,
      })

      if (!emailSent) {
        throw new Error('ไม่สามารถส่งอีเมล์ได้')
      }

      // บันทึกข้อมูลชั่วคราวใน localStorage
      localStorage.setItem(
        'tempStudentData',
        JSON.stringify({
          ...studentData,
          email,
          classCode,
          verificationCode: code,
        }),
      )

      setStep(2)
    } catch (error) {
      console.error('Error:', error)
      alert('เกิดข้อผิดพลาดในการส่งรหัสผ่าน')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (verificationCode !== generatedCode) {
        alert('รหัสผ่านไม่ถูกต้อง')
        setLoading(false)
        return
      }

      // บันทึกข้อมูลนักศึกษาลงฐานข้อมูล พร้อมรหัสผ่าน
      const supabase = createClient()
      const email = `${studentData.studentId}@mail.rmutt.ac.th`

      const { data, error } = await supabase
        .from('students')
        .insert([
          {
            student_id: studentData.studentId,
            first_name: studentData.firstName,
            last_name: studentData.lastName,
            student_number: parseInt(studentData.studentNumber),
            section: classInfo.section_code,
            semester: classInfo.semester,
            academic_year: classInfo.academic_year,
            email: email,
            password_code: generatedCode,
            class_code: classCode,
          },
        ])
        .select()
        .single()

      if (error) {
        if (error.code === '23505') {
          alert('รหัสนักศึกษานี้ได้ลงทะเบียนแล้ว')
        } else {
          throw error
        }
        setLoading(false)
        return
      }

      // บันทึก session
      localStorage.setItem(
        'studentSession',
        JSON.stringify({
          studentId: data.id,
          studentCode: studentData.studentId,
          name: `${studentData.firstName} ${studentData.lastName}`,
          classCode: classCode,
        }),
      )

      // ลบข้อมูลชั่วคราว
      localStorage.removeItem('tempStudentData')

      // ไปหน้า dashboard
      router.push('/student/dashboard')
    } catch (error) {
      console.error('Error:', error)
      alert('เกิดข้อผิดพลาดในการลงทะเบียน')
    } finally {
      setLoading(false)
    }
  }

  if (!classInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูลกลุ่มเรียน...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        {/* ข้อมูลกลุ่มเรียน */}
        <Card className="mb-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-xl text-gray-800">
              {classInfo.subject}
            </CardTitle>
            <CardDescription>
              {classInfo.section_name} | อาจารย์ผู้สอน:{' '}
              {classInfo.instructor_name}
              <br />
              ภาคเรียนที่ {classInfo.semester}/{classInfo.academic_year}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* ขั้นตอนที่ 1: กรอกข้อมูลนักศึกษา */}
        {step === 1 && (
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-gray-800">
                ลงทะเบียนเข้าร่วมกลุ่มเรียน
              </CardTitle>
              <CardDescription className="text-center">
                กรอกข้อมูลของคุณเพื่อเข้าร่วมกลุ่มเรียน
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmitStudentInfo} className="space-y-4">
                <div>
                  <Label htmlFor="studentId">รหัสนักศึกษา *</Label>
                  <Input
                    id="studentId"
                    value={studentData.studentId}
                    onChange={(e) =>
                      setStudentData((prev) => ({
                        ...prev,
                        studentId: e.target.value,
                      }))
                    }
                    placeholder="เช่น 1165104006606"
                    required
                    maxLength={13}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    ระบบจะส่งรหัสผ่านไปที่{' '}
                    {studentData.studentId
                      ? `${studentData.studentId}@mail.rmutt.ac.th`
                      : 'อีเมล์มหาวิทยาลัย'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">ชื่อ *</Label>
                    <Input
                      id="firstName"
                      value={studentData.firstName}
                      onChange={(e) =>
                        setStudentData((prev) => ({
                          ...prev,
                          firstName: e.target.value,
                        }))
                      }
                      placeholder="ชื่อ"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">นามสกุล *</Label>
                    <Input
                      id="lastName"
                      value={studentData.lastName}
                      onChange={(e) =>
                        setStudentData((prev) => ({
                          ...prev,
                          lastName: e.target.value,
                        }))
                      }
                      placeholder="นามสกุล"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="studentNumber">เลขที่ *</Label>
                  <Input
                    id="studentNumber"
                    type="number"
                    value={studentData.studentNumber}
                    onChange={(e) =>
                      setStudentData((prev) => ({
                        ...prev,
                        studentNumber: e.target.value,
                      }))
                    }
                    placeholder="เลขที่ในกลุ่มเรียน"
                    required
                    min="1"
                    max="100"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  disabled={loading}
                >
                  {loading ? 'กำลังส่งรหัสผ่าน...' : 'ส่งรหัสผ่านไปอีเมล์'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ขั้นตอนที่ 2: ใส่รหัสผ่าน */}
        {step === 2 && (
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-gray-800">
                ตรวจสอบอีเมล์
              </CardTitle>
              <CardDescription>
                เราได้ส่งรหัสผ่านไปที่ {studentData.studentId}@mail.rmutt.ac.th
                แล้ว
                <br />
                <span className="text-amber-600 font-medium">
                  (สำหรับการทดสอบ: รหัสผ่านคือ {generatedCode})
                </span>
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div>
                  <Label htmlFor="verificationCode">รหัสผ่าน</Label>
                  <Input
                    id="verificationCode"
                    value={verificationCode}
                    onChange={(e) =>
                      setVerificationCode(e.target.value.toUpperCase())
                    }
                    placeholder="ใส่รหัสผ่าน 6 หลัก"
                    required
                    maxLength={6}
                    className="text-center text-lg font-mono"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    ย้อนกลับ
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    disabled={loading}
                  >
                    {loading ? 'กำลังตรวจสอบ...' : 'ยืนยัน'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
