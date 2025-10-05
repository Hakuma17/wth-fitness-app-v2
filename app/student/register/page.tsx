"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { supabaseBrowser } from '@/lib/supabase'
import { toast } from 'sonner'

export default function StudentRegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    studentNumber: '',
    section: '',
    semester: '',
    academicYear: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data: { user } } = await supabaseBrowser().auth.getUser()
      
      if (!user) {
        toast.error('กรุณาเข้าสู่ระบบก่อน')
        router.push('/auth/login')
        return
      }

      const { error } = await supabaseBrowser()
        .from('students')
        .insert([
          {
            id: user.id,
            student_id: formData.studentId,
            first_name: formData.firstName,
            last_name: formData.lastName,
            student_number: parseInt(formData.studentNumber),
            section: formData.section,
            semester: formData.semester,
            academic_year: formData.academicYear,
            email: user.email
          }
        ])

      if (error) {
        console.error('Error inserting student:', error)
        console.error('Error details:', JSON.stringify(error, null, 2))
        
        // Handle specific error cases
        if (error.code === '23505') {
          toast.error('รหัสนักศึกษานี้ถูกใช้งานแล้ว')
        } else if (error.code === '23503') {
          toast.error('เกิดข้อผิดพลาดในการเชื่อมโยงข้อมูล กรุณาเข้าสู่ระบบใหม่')
        } else {
          toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' + (error.message || 'Unknown error'))
        }
        return
      }

      toast.success('ลงทะเบียนสำเร็จ!')
      router.push('/student/dashboard')
    } catch (error) {
      console.error('Registration error:', error)
      toast.error('เกิดข้อผิดพลาดในการลงทะเบียน')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="w-20 h-20 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">ลงทะเบียนนักศึกษา</CardTitle>
            <CardDescription className="text-gray-600">
              กรุณากรอกข้อมูลส่วนตัวเพื่อเข้าใช้ระบบประเมินสมรรถภาพทางกาย
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="studentId" className="text-sm font-medium text-gray-700">
                    รหัสนักศึกษา <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="studentId"
                    placeholder="เช่น 65123456789"
                    value={formData.studentId}
                    onChange={(e) => handleInputChange('studentId', e.target.value)}
                    required
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="studentNumber" className="text-sm font-medium text-gray-700">
                    เลขที่ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="studentNumber"
                    type="number"
                    placeholder="เช่น 25"
                    value={formData.studentNumber}
                    onChange={(e) => handleInputChange('studentNumber', e.target.value)}
                    required
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
                    ชื่อ <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    placeholder="ชื่อจริง"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    required
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
                    นามสกุล <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    placeholder="นามสกุล"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    required
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="section" className="text-sm font-medium text-gray-700">
                    กลุ่มเรียน <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="section"
                    value={formData.section}
                    onChange={(e) => handleInputChange('section', e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกกลุ่มเรียน</option>
                    <option value="01">01</option>
                    <option value="02">02</option>
                    <option value="03">03</option>
                    <option value="04">04</option>
                    <option value="05">05</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="semester" className="text-sm font-medium text-gray-700">
                    ภาคการศึกษา <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="semester"
                    value={formData.semester}
                    onChange={(e) => handleInputChange('semester', e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกภาคเรียน</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3 (ฤดูร้อน)</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="academicYear" className="text-sm font-medium text-gray-700">
                    ปีการศึกษา <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="academicYear"
                    value={formData.academicYear}
                    onChange={(e) => handleInputChange('academicYear', e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">เลือกปีการศึกษา</option>
                    <option value="2567">2567</option>
                    <option value="2568">2568</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="flex-1"
                >
                  ย้อนกลับ
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? 'กำลังลงทะเบียน...' : 'ลงทะเบียน'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}