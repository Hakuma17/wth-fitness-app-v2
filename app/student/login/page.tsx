'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { User, Lock, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function StudentLoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    studentId: '',
    passwordCode: ''
  })
  const [error, setError] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetMessage, setResetMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()
      
      // Debug: ตรวจสอบข้อมูลที่ใส่
      console.log('Login attempt:', {
        studentId: formData.studentId,
        passwordCode: formData.passwordCode.toUpperCase()
      })
      
      // ตรวจสอบว่ามีข้อมูลนักศึกษาไหม
      const { data: studentCheck, error: checkError } = await supabase
        .from('students')
        .select('student_id, password_code, is_active, first_name, last_name')
        .eq('student_id', formData.studentId)
        .single()
      
      console.log('Student check result:', studentCheck, checkError)
      
      if (checkError || !studentCheck) {
        setError('ไม่พบรหัสนักศึกษานี้ในระบบ')
        setLoading(false)
        return
      }
      
      if (!studentCheck.is_active) {
        setError('บัญชีของคุณถูกระงับ กรุณาติดต่อเจ้าหน้าที่')
        setLoading(false)
        return
      }
      
      if (studentCheck.password_code !== formData.passwordCode.toUpperCase()) {
        setError(`รหัสผ่านไม่ถูกต้อง (คาดหวัง: ${studentCheck.password_code})`)
        setLoading(false)
        return
      }
      
      // ดึงข้อมูลเต็ม
      const { data: student, error: loginError } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', formData.studentId)
        .single()

      if (loginError || !student) {
        setError('เกิดข้อผิดพลาดในการดึงข้อมูลนักศึกษา')
        setLoading(false)
        return
      }

      // บันทึก session
      localStorage.setItem('studentSession', JSON.stringify({
        studentId: student.student_id, // ใช้ student_id (string) แทน id (UUID)
        studentUUID: student.id, // เก็บ UUID ไว้ใช้กับ database operations
        studentCode: student.student_id,
        name: `${student.first_name} ${student.last_name}`,
        classCode: student.class_code,
        section: student.section
      }))

      // ไปหน้า dashboard
      router.push('/student/dashboard')
      
    } catch (error) {
      console.error('Login error:', error)
      setError('เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleResetPassword = async () => {
    if (!formData.studentId) {
      setError('กรุณาใส่รหัสนักศึกษาก่อน')
      return
    }

    setResetLoading(true)
    setError('')
    setResetMessage('')

    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: formData.studentId })
      })

      const result = await response.json()

      if (response.ok) {
        setResetMessage(`✅ ${result.message}`)
      } else {
        setError(result.error)
      }
    } catch (error) {
      setError('เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-md mx-auto pt-20">
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl text-gray-800">เข้าสู่ระบบนักศึกษา</CardTitle>
            <CardDescription>
              ใช้รหัสนักศึกษาและรหัสผ่านที่ได้รับทางอีเมล์
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="studentId">รหัสนักศึกษา *</Label>
                <Input
                  id="studentId"
                  value={formData.studentId}
                  onChange={(e) => handleInputChange('studentId', e.target.value)}
                  placeholder="เช่น 1165104006606"
                  required
                  maxLength={13}
                />
              </div>

              <div>
                <Label htmlFor="passwordCode">รหัสผ่าน *</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="passwordCode"
                    type="text"
                    value={formData.passwordCode}
                    onChange={(e) => handleInputChange('passwordCode', e.target.value.toUpperCase())}
                    placeholder="รหัสผ่าน 6 หลัก"
                    required
                    maxLength={6}
                    className="pl-10 text-center font-mono text-lg"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  รหัสผ่านที่ได้รับทางอีเมล์มหาวิทยาลัย
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {resetMessage && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm">{resetMessage}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                disabled={loading}
              >
                {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetPassword}
                  disabled={resetLoading}
                  className="text-sm"
                >
                  {resetLoading ? 'กำลังส่ง...' : '🔄 ลืมรหัสผ่าน? ส่งรหัสใหม่'}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-800 mb-2">ยังไม่ได้ลงทะเบียน?</h3>
                <p className="text-sm text-gray-600 mb-3">
                  ขอลิงค์จากอาจารย์เพื่อลงทะเบียนเข้าร่วมกลุ่มเรียน
                </p>
                <Link href="/">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    กลับหน้าแรก
                  </Button>
                </Link>
              </div>
            </div>

            {/* Demo Info */}
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-xs text-amber-700">
                <strong>สำหรับทดสอบ:</strong> ใช้รหัสนักศึกษา <code>65001234567</code> และรหัสผ่าน <code>ABC123</code>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}