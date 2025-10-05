"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Heart, Save, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function StepTestPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [studentSession, setStudentSession] = useState<any>(null)

  const form = useForm({
    defaultValues: { 
      restingHeartRate: 70,
      postExerciseHeartRate: 120 
    },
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
  const restingHR = values.restingHeartRate ?? 70
  const postExerciseHR = values.postExerciseHeartRate ?? 120

  // คำนวณ Recovery Heart Rate
  const recoveryRate = postExerciseHR - restingHR

  const getCardioLevel = (recovery: number) => {
    // เกณฑ์การฟื้นตัวของหัวใจ (ยิ่งน้อยยิ่งดี)
    if (recovery <= 30) return 'excellent'
    if (recovery <= 40) return 'good'
    if (recovery <= 50) return 'average'
    if (recovery <= 60) return 'below_average'
    return 'poor'
  }

  const getCardioColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200'
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'average': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'below_average': return 'text-orange-600 bg-orange-50 border-orange-200'
      default: return 'text-red-600 bg-red-50 border-red-200'
    }
  }

  const getCardioText = (level: string) => {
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
      const level = getCardioLevel(recoveryRate)
      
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
          test_type: 'step-test',
          completed: true,
          score: recoveryRate,
          assessment_level: level,
          notes: `อัตราการเต้นหัวใจพัก: ${restingHR} ครั้ง/นาที, หลังออกกำลังกาย: ${postExerciseHR} ครั้ง/นาที`,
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
      console.error('Error saving step-test results:', error)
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
            <p className="text-gray-600 mb-4">ผลการทดสอบการเต้นของหัวใจของคุณได้ถูกบันทึกเรียบร้อยแล้ว</p>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
              <p className="text-sm text-blue-700">กำลังกลับไปหน้าหลัก...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 p-4">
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
            <div className="mx-auto w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-10 h-10 text-rose-600 animate-pulse" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">ทดสอบการเต้นของหัวใจ</h1>
            <p className="text-gray-600">การทดสอบความแข็งแรงของระบบหัวใจและหลอดเลือด</p>
          </div>
        </div>

        {/* Input Form */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center">
              💓 บันทึกผลการทดสอบ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="restingHR" className="text-gray-700 font-medium">อัตราการเต้นหัวใจพัก (ครั้ง/นาที)</Label>
                <Input 
                  id="restingHR" 
                  type="number" 
                  placeholder="เช่น 70"
                  className="text-lg p-3"
                  {...form.register('restingHeartRate', { valueAsNumber: true })} 
                />
                <p className="text-sm text-gray-500">วัดก่อนออกกำลังกาย</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="postHR" className="text-gray-700 font-medium">อัตราการเต้นหัวใจหลังออกกำลังกาย (ครั้ง/นาที)</Label>
                <Input 
                  id="postHR" 
                  type="number" 
                  placeholder="เช่น 120"
                  className="text-lg p-3"
                  {...form.register('postExerciseHeartRate', { valueAsNumber: true })} 
                />
                <p className="text-sm text-gray-500">วัดหลังทดสอบ 1 นาที</p>
              </div>
            </div>

            {/* Results */}
            {restingHR > 0 && postExerciseHR > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-rose-50 to-pink-50 rounded-lg border border-rose-200">
                <div className="text-center">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-600">หัวใจพัก</div>
                      <div className="text-2xl font-bold text-blue-600">{restingHR}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-600">หลังออกกำลังกาย</div>
                      <div className="text-2xl font-bold text-orange-600">{postExerciseHR}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-gray-600">ผลต่าง</div>
                      <div className="text-2xl font-bold text-rose-600">{recoveryRate}</div>
                    </div>
                  </div>
                  <div className={`inline-block px-4 py-2 rounded-full border ${getCardioColor(getCardioLevel(recoveryRate))}`}>
                    <span className="font-medium">ระดับ: {getCardioText(getCardioLevel(recoveryRate))}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            {restingHR > 0 && postExerciseHR > 0 && (
              <div className="text-center pt-4">
                <Button 
                  onClick={saveResults}
                  disabled={loading}
                  className="bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 px-8 py-3 text-lg"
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
                <div className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <p className="text-gray-700">วัดอัตราการเต้นของหัวใจขณะพัก (นั่งพัก 5 นาที)</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <p className="text-gray-700">ขึ้นลงบันได หรือแท่นสูง 20 ซม. เป็นเวลา 3 นาที</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <p className="text-gray-700">จังหวะ: ขึ้น-ลง-ขึ้น-ลง (ประมาณ 96 ครั้ง/นาที)</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm font-bold">4</div>
                <p className="text-gray-700">หยุดแล้ววัดอัตราการเต้นหัวใจทันที</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-sm font-bold">5</div>
                <p className="text-gray-700">วัดต่อเนื่องเป็นเวลา 1 นาที</p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>เกณฑ์การประเมิน:</strong> ผลต่างของอัตราการเต้นหัวใจ ยิ่งน้อยยิ่งดี (≤30 = ยอดเยี่ยม)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}