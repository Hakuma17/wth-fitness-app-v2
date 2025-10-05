"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { bmiSchema } from '@/lib/validation'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { bmiStatusThai, bmiValue } from '@/domain/fitness'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Calculator, Save, CheckCircle } from 'lucide-react'
import Link from 'next/link'

type FormValues = typeof bmiSchema._type

export default function BMIPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [studentSession, setStudentSession] = useState<any>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(bmiSchema),
    defaultValues: { heightCm: 170, weightKg: 65 },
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
  const bmi = bmiValue(values.heightCm ?? 0, values.weightKg ?? 0)
  const status = bmiStatusThai(bmi)

  const getBMICategory = (bmiValue: number) => {
    if (bmiValue < 18.5) return 'underweight'
    if (bmiValue < 25) return 'normal'
    if (bmiValue < 30) return 'overweight'
    return 'obese'
  }

  const getBMIColor = (status: string) => {
    switch (status) {
      case 'Good': return 'text-green-600 bg-green-50 border-green-200'
      case 'Fair': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      default: return 'text-red-600 bg-red-50 border-red-200'
    }
  }

  const saveResults = async () => {
    if (!studentSession) return

    setLoading(true)
    try {
      const supabase = createClient()
      const category = getBMICategory(bmi)
      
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
          test_type: 'bmi',
          completed: true,
          height: parseFloat(values.heightCm?.toString() || '0'),
          weight: parseFloat(values.weightKg?.toString() || '0'),
          bmi_value: parseFloat(bmi.toFixed(2)),
          bmi_category: category,
          score: parseFloat(bmi.toFixed(2)),
          assessment_level: category,
          notes: `BMI: ${bmi.toFixed(2)} (${status}) - ส่วนสูง: ${values.heightCm} ซม., น้ำหนัก: ${values.weightKg} กก.`,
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
      console.error('Error saving BMI results:', error)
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
            <p className="text-gray-600 mb-4">ผลการทดสอบ BMI ของคุณได้ถูกบันทึกเรียบร้อยแล้ว</p>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
              <p className="text-sm text-blue-700">กำลังกลับไปหน้าหลัก...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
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
            <div className="mx-auto w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Calculator className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">คำนวณดัชนีมวลกาย (BMI)</h1>
            <p className="text-gray-600">การประเมินสัดส่วนร่างกายเพื่อสุขภาพที่ดี</p>
          </div>
        </div>

        {/* Input Form */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800 flex items-center">
              📊 กรอกข้อมูลของคุณ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="height" className="text-gray-700 font-medium">ส่วนสูง (ซม.)</Label>
                <Input 
                  id="height" 
                  type="number" 
                  step="0.1" 
                  placeholder="เช่น 170"
                  className="text-lg p-3"
                  {...form.register('heightCm', { valueAsNumber: true })} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight" className="text-gray-700 font-medium">น้ำหนัก (กก.)</Label>
                <Input 
                  id="weight" 
                  type="number" 
                  step="0.1" 
                  placeholder="เช่น 65"
                  className="text-lg p-3"
                  {...form.register('weightKg', { valueAsNumber: true })} 
                />
              </div>
            </div>

            {/* Results */}
            {Number.isFinite(bmi) && bmi > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    BMI: {bmi.toFixed(2)}
                  </div>
                  <div className={`inline-block px-4 py-2 rounded-full border ${getBMIColor(status)}`}>
                    <span className="font-medium">ระดับ: {status}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            {Number.isFinite(bmi) && bmi > 0 && (
              <div className="text-center pt-4">
                <Button 
                  onClick={saveResults}
                  disabled={loading}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-8 py-3 text-lg"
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
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <p className="text-gray-700">วัดส่วนสูงหน่วยเซนติเมตร และน้ำหนักหน่วยกิโลกรัม</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <p className="text-gray-700">กรอกข้อมูลในช่องที่กำหนด ระบบจะคำนวณ BMI อัตโนมัติ</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <p className="text-gray-700">ตรวจสอบผลการประเมินและคลิก "บันทึกผลการทดสอบ"</p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-700">
                <strong>สูตรคำนวณ:</strong> BMI = น้ำหนัก (กก.) ÷ ส่วนสูง² (ม.)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

