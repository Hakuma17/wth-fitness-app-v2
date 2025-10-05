"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { sitAndReachSchema } from '@/lib/validation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { evaluateByStandard } from '@/domain/fitness'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Ruler, Save, CheckCircle } from 'lucide-react'
import Link from 'next/link'

type FormValues = typeof sitAndReachSchema._type

export default function SitAndReachPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [studentSession, setStudentSession] = useState<any>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(sitAndReachSchema),
    defaultValues: { distanceCm: 25 },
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
  const distance = values.distanceCm ?? 0
  const rating = evaluateByStandard('sit_and_reach', distance, 21, 'male')

  const getFlexibilityLevel = (distance: number) => {
    if (distance >= 25) return 'excellent'
    if (distance >= 20) return 'good'
    if (distance >= 15) return 'average'
    if (distance >= 10) return 'below_average'
    return 'poor'
  }

  const getFlexibilityColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200'
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'average': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'below_average': return 'text-orange-600 bg-orange-50 border-orange-200'
      default: return 'text-red-600 bg-red-50 border-red-200'
    }
  }

  const getFlexibilityText = (level: string) => {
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
      const level = getFlexibilityLevel(distance)
      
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
          test_type: 'sit-reach',
          completed: true,
          score: distance,
          assessment_level: level,
          notes: `ระยะห่าง: ${distance} ซม.`,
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
      console.error('Error saving sit-reach results:', error)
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
            <p className="text-gray-600 mb-4">ผลการทดสอบความยืดหยุ่นของคุณได้ถูกบันทึกเรียบร้อยแล้ว</p>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
              <p className="text-sm text-blue-700">กำลังกลับไปหน้าหลัก...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 p-4">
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
            <div className="mx-auto w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Ruler className="w-10 h-10 text-orange-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">นั่งก้มตัวไปข้างหน้า</h1>
            <p className="text-gray-600">การทดสอบความยืดหยุ่นของกล้ามเนื้อ</p>
          </div>
        </div>

        {/* Input Form */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center">
              📏 บันทึกผลการทดสอบ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="distance" className="text-gray-700 font-medium">ระยะห่างที่วัดได้ (ซม.)</Label>
              <Input 
                id="distance" 
                type="number" 
                step="0.1" 
                placeholder="เช่น 25.5"
                className="text-lg p-3"
                {...form.register('distanceCm', { valueAsNumber: true })} 
              />
              <p className="text-sm text-gray-500">
                ระยะห่างจากปลายนิ้วมือถึงปลายเท้า (เซนติเมตร)
              </p>
            </div>

            {/* Results */}
            {distance > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-200">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600 mb-2">
                    {distance.toFixed(1)} ซม.
                  </div>
                  <div className={`inline-block px-4 py-2 rounded-full border ${getFlexibilityColor(getFlexibilityLevel(distance))}`}>
                    <span className="font-medium">ระดับ: {getFlexibilityText(getFlexibilityLevel(distance))}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            {distance > 0 && (
              <div className="text-center pt-4">
                <Button 
                  onClick={saveResults}
                  disabled={loading}
                  className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700 px-8 py-3 text-lg"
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
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <p className="text-gray-700">นั่งพื้นเหยียดขาตรง เท้าชิดกำแพงหรือแท่นวัด</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <p className="text-gray-700">ค่อยๆ ก้มตัวไปข้างหน้าให้มากที่สุดเท่าที่ทำได้</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <p className="text-gray-700">วัดระยะห่างจากปลายนิ้วมือถึงปลายเท้า</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">4</div>
                <p className="text-gray-700">บันทึกผลการวัดที่ได้ (เซนติเมตร)</p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>เกณฑ์การประเมิน:</strong> ยิ่งเอื้อมได้ไกลมากเท่าไหร่ ความยืดหยุ่นยิ่งดีมากขึ้น
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}