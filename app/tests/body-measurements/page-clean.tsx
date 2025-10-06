'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { supabaseBrowser } from '@/lib/supabase'
import { toast } from 'sonner'

interface BodyMeasurements {
  height: number
  weight: number
  chest: number
  waist: number
  hips: number
  shoulders: number
  arms: number
  thighs: number
  calves: number
  wrists: number
  ankles: number
  neck: number
}

interface StudentData {
  id: string
  student_id: string
  first_name: string
  last_name: string
}

export default function BodyMeasurementsTest() {
  const router = useRouter()
  const [student, setStudent] = useState<StudentData | null>(null)
  const [measurements, setMeasurements] = useState<BodyMeasurements>({
    height: 0,
    weight: 0,
    chest: 0,
    waist: 0,
    hips: 0,
    shoulders: 0,
    arms: 0,
    thighs: 0,
    calves: 0,
    wrists: 0,
    ankles: 0,
    neck: 0
  })
  const [selectedPart, setSelectedPart] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadStudentData()
  }, [])

  const loadStudentData = async () => {
    try {
      const sessionData = localStorage.getItem('studentSession')
      if (!sessionData) {
        router.push('/student/login')
        return
      }

      const session = JSON.parse(sessionData)
      
      const { data: studentData, error: studentError } = await supabaseBrowser()
        .from('students')
        .select('*')
        .eq('student_id', session.studentId)
        .single()

      if (studentError) {
        if (studentError.code === 'PGRST116') {
          router.push('/student/login')
          return
        }
        throw studentError
      }

      setStudent(studentData)

      // Load existing measurements if any
      const { data: existingMeasurements } = await supabaseBrowser()
        .from('body_measurements')
        .select('*')
        .eq('student_id', studentData.id)
        .single()

      if (existingMeasurements) {
        setMeasurements({
          height: existingMeasurements.height || 0,
          weight: existingMeasurements.weight || 0,
          chest: existingMeasurements.chest || 0,
          waist: existingMeasurements.waist || 0,
          hips: existingMeasurements.hips || 0,
          shoulders: existingMeasurements.shoulders || 0,
          arms: existingMeasurements.arms || 0,
          thighs: existingMeasurements.thighs || 0,
          calves: existingMeasurements.calves || 0,
          wrists: existingMeasurements.wrists || 0,
          ankles: existingMeasurements.ankles || 0,
          neck: existingMeasurements.neck || 0
        })
      }
    } catch (error) {
      console.error('Error loading student data:', error)
      toast.error('เกิดข้อผิดพลาดในการโหลดข้อมูล')
    } finally {
      setLoading(false)
    }
  }

  const handleMeasurementChange = (part: keyof BodyMeasurements, value: string) => {
    setMeasurements(prev => ({
      ...prev,
      [part]: parseFloat(value) || 0
    }))
  }

  const handleSave = async () => {
    if (!student) return

    try {
      setSaving(true)

      const { error } = await supabaseBrowser()
        .from('body_measurements')
        .upsert({
          student_id: student.id,
          ...measurements,
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      toast.success('บันทึกข้อมูลการวัดสัดส่วนเรียบร้อยแล้ว!')
    } catch (error) {
      console.error('Error saving measurements:', error)
      toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล')
    } finally {
      setSaving(false)
    }
  }

  const measurementFields = [
    { key: 'height', label: 'ส่วนสูง (ซม.)' },
    { key: 'weight', label: 'น้ำหนัก (กก.)' },
    { key: 'neck', label: 'รอบคอ (ซม.)' },
    { key: 'shoulders', label: 'รอบไหล่ (ซม.)' },
    { key: 'chest', label: 'รอบหน้าอก (ซม.)' },
    { key: 'arms', label: 'รอบแขน (ซม.)' },
    { key: 'waist', label: 'รอบเอว (ซม.)' },
    { key: 'hips', label: 'รอบสะโพก (ซม.)' },
    { key: 'thighs', label: 'รอบต้นขา (ซม.)' },
    { key: 'calves', label: 'รอบน่อง (ซม.)' },
    { key: 'wrists', label: 'รอบข้อมือ (ซม.)' },
    { key: 'ankles', label: 'รอบข้อเท้า (ซม.)' }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <Link 
              href="/student/dashboard"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors duration-200"
            >
              <span>←</span> กลับไปหน้า Dashboard
            </Link>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              📏 การวัดสัดส่วนร่างกาย
            </h1>
            {student && (
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold text-gray-800">
                  {student.first_name} {student.last_name}
                </h2>
                <p className="text-gray-600">
                  รหัสนักศึกษา: {student.student_id}
                </p>
              </div>
            )}
          </div>

          {/* Measurement Form */}
          <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-purple-50">
            <CardHeader>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                📝 บันทึกข้อมูลการวัด
              </CardTitle>
              <CardDescription>
                กรอกข้อมูลการวัดสัดส่วนต่างๆ ของร่างกาย
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {measurementFields.map((field) => {
                  const value = measurements[field.key as keyof BodyMeasurements]
                  return (
                    <div key={field.key} className="space-y-2">
                      <Label 
                        htmlFor={field.key}
                        className="text-sm font-medium"
                      >
                        {field.label}
                      </Label>
                      <Input
                        id={field.key}
                        type="number"
                        step="0.1"
                        placeholder={`ใส่ค่า${field.label.split(' ')[0]}`}
                        value={value > 0 ? value.toString() : ''}
                        onChange={(e) => handleMeasurementChange(field.key as keyof BodyMeasurements, e.target.value)}
                        className="text-center"
                      />
                    </div>
                  )
                })}
              </div>

              {/* Body Composition Summary */}
              {measurements.height > 0 && measurements.weight > 0 && (
                <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    📊 สรุปข้อมูลร่างกาย
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {(measurements.weight / Math.pow(measurements.height / 100, 2)).toFixed(1)}
                      </div>
                      <div className="text-sm text-gray-600">BMI</div>
                    </div>
                    {measurements.waist > 0 && measurements.hips > 0 && (
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {(measurements.waist / measurements.hips).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">อัตราส่วนเอว-สะโพก</div>
                      </div>
                    )}
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {measurements.height} ซม.
                      </div>
                      <div className="text-sm text-gray-600">ส่วนสูง</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="flex gap-4 pt-6">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 text-lg font-medium"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      กำลังบันทึก...
                    </>
                  ) : (
                    '💾 บันทึกข้อมูล'
                  )}
                </Button>
                <Link href="/student/dashboard">
                  <Button variant="outline" className="px-6 py-3">
                    ยกเลิก
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card className="shadow-lg border-0 bg-gradient-to-r from-yellow-50 to-orange-50">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-orange-800 flex items-center gap-2">
                💡 วิธีการวัดสัดส่วนร่างกาย
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">📏 ส่วนสูง</h4>
                  <p className="text-gray-600">วัดจากปลายเท้าถึงยอดหัว โดยยืนตัวตรง</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">⚖️ น้ำหนัก</h4>
                  <p className="text-gray-600">วัดด้วยเครื่องชั่งน้ำหนักมาตรฐาน</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">👤 รอบหน้าอก</h4>
                  <p className="text-gray-600">วัดรอบส่วนที่กว้างที่สุดของหน้าอก</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">🏃 รอบเอว</h4>
                  <p className="text-gray-600">วัดรอบส่วนที่เล็กที่สุดของเอว</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">🍑 รอบสะโพก</h4>
                  <p className="text-gray-600">วัดรอบส่วนที่กว้างที่สุดของสะโพก</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-orange-700">💪 รอบแขน</h4>
                  <p className="text-gray-600">วัดรอบส่วนที่ใหญ่ที่สุดของแขนบน</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}