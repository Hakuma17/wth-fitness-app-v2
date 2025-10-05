"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Dumbbell, Save, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function HandGripPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [studentSession, setStudentSession] = useState<any>(null)

  const form = useForm({
    defaultValues: { gripStrength: 35 },
  })

  useEffect(() => {
    // ตรวจสอบ session
    const sessionData = localStorage.getItem('studentSession')
    if (!sessionData) {
      router.push('/student/login')
      return
    }
    setStudentSession(JSON.parse(sessionData))
  }, [router])

  const values = form.watch()
  const strength = values.gripStrength ?? 0

  const getStrengthLevel = (strength: number) => {
    // เกณฑ์สำหรับผู้ใหญ่ทั่วไป (กิโลกรัม)
    if (strength >= 45) return 'excellent'
    if (strength >= 35) return 'good'
    if (strength >= 25) return 'average'
    if (strength >= 20) return 'below_average'
    return 'poor'
  }

  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200'
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'average': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'below_average': return 'text-orange-600 bg-orange-50 border-orange-200'
      default: return 'text-red-600 bg-red-50 border-red-200'
    }
  }

  const getStrengthText = (level: string) => {
    switch (level) {
      case 'excellent': return 'ยอดเยี่ยม'
      case 'good': return 'ดี'
      case 'average': return 'ปานกลาง'
      case 'below_average': return 'ต่ำกว่าเกณฑ์'
      default: return 'ต้องปรับปรุง'
    }
  }

  const saveResults = async () => {
    if (!studentSession) return

    setLoading(true)
    try {
      const supabase = createClient()
      const level = getStrengthLevel(strength)
      
      // ดึงข้อมูล student เพื่อใช้ student.id (UUID)
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('id')
        .eq('student_id', studentSession.studentId)
        .single()
      
      if (studentError || !student) {
        throw new Error('ไม่พบข้อมูลนักเรียน')
      }
      
      // บันทึกผลการทดสอบ
      const { error } = await supabase
        .from('test_results')
        .upsert([{
          student_id: student.id,
          test_type: 'hand-grip',
          completed: true,
          score: strength,
          assessment_level: level,
          notes: `แรงบีบมือ: ${strength} กก.`,
          updated_at: new Date().toISOString()
        }], {
          onConflict: 'student_id,test_type'
        })

      if (error) throw error

      setSaved(true)
      setTimeout(() => {
        router.push('/student/dashboard')
      }, 2000)

    } catch (error) {
      console.error('Error saving hand-grip results:', error)
      alert('เกิดข้อผิดพลาดในการบันทึกผล')
    } finally {
      setLoading(false)
    }
  }

  if (!studentSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    )
  }

  if (saved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-8">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">บันทึกผลสำเร็จ! 🎉</h2>
            <p className="text-gray-600 mb-4">ผลการทดสอบแรงบีบมือของคุณได้ถูกบันทึกเรียบร้อยแล้ว</p>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
              <p className="text-sm text-blue-700">กำลังกลับไปหน้าหลัก...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/student/dashboard">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              กลับหน้าหลัก
            </Button>
          </Link>
          <div className="text-center">
            <div className="mx-auto w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <Dumbbell className="w-10 h-10 text-purple-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">แรงบีบมือ</h1>
            <p className="text-gray-600">การทดสอบความแข็งแรงของกล้ามเนื้อมือ</p>
          </div>
        </div>

        {/* Input Form */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center">
              💪 บันทึกผลการทดสอบ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="strength" className="text-gray-700 font-medium">แรงบีบมือ (กิโลกรัม)</Label>
              <Input 
                id="strength" 
                type="number" 
                step="0.1" 
                placeholder="เช่น 35.5"
                className="text-lg p-3"
                {...form.register('gripStrength', { valueAsNumber: true })} 
              />
              <p className="text-sm text-gray-500">
                ค่าแรงบีบมือที่วัดได้จากเครื่องวัดแรงบีบมือ
              </p>
            </div>

            {/* Results */}
            {strength > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {strength.toFixed(1)} กก.
                  </div>
                  <div className={`inline-block px-4 py-2 rounded-full border ${getStrengthColor(getStrengthLevel(strength))}`}>
                    <span className="font-medium">ระดับ: {getStrengthText(getStrengthLevel(strength))}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            {strength > 0 && (
              <div className="text-center pt-4">
                <Button 
                  onClick={saveResults}
                  disabled={loading}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8 py-3 text-lg"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      กำลังบันทึก...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      บันทึกผลการทดสอบ
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">📋 วิธีการทดสอบ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <p className="text-gray-700">ใช้เครื่องวัดแรงบีบมือ (Hand Grip Dynamometer)</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <p className="text-gray-700">ยืนตัวตรง แขนข้างที่ทดสอบห้อยลงตามธรรมชาติ</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <p className="text-gray-700">บีบเครื่องวัดด้วยแรงมากที่สุดเป็นเวลา 3-5 วินาที</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">4</div>
                <p className="text-gray-700">ทดสอบ 2-3 ครั้ง เอาค่าที่ดีที่สุด</p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>เกณฑ์การประเมิน:</strong> ค่าปกติสำหรับผู้ใหญ่ 25-45 กก. (ขึ้นกับเพศและอายุ)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}