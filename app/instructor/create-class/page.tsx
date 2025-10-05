'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { Copy, CheckCircle } from 'lucide-react'

export default function CreateClassPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    sectionCode: '',
    sectionName: '',
    instructorName: '',
    semester: '1',
    academicYear: '2567',
    subject: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [generatedLink, setGeneratedLink] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // สร้าง unique class code
      const classCode = `${formData.sectionCode}-${formData.semester}-${formData.academicYear}-${Date.now()}`
      
      // บันทึกข้อมูลกลุ่มเรียน
      const supabase = createClient()
      const { data, error } = await supabase
        .from('class_sections')
        .insert([{
          section_code: formData.sectionCode,
          section_name: formData.sectionName,
          instructor_name: formData.instructorName,
          semester: formData.semester,
          academic_year: formData.academicYear,
          subject: formData.subject,
          description: formData.description,
          class_code: classCode,
          is_active: true
        }])
        .select()
        .single()

      if (error) throw error

      // สร้างลิงค์สำหรับนักศึกษา
      const studentLink = `${window.location.origin}/student/join/${classCode}`
      setGeneratedLink(studentLink)

    } catch (error) {
      console.error('Error creating class:', error)
      alert('เกิดข้อผิดพลาดในการสร้างกลุ่มเรียน')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (generatedLink) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <div className="max-w-2xl mx-auto pt-8">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-gray-800">สร้างกลุ่มเรียนสำเร็จ! 🎉</CardTitle>
              <CardDescription>
                ลิงค์สำหรับนักศึกษาพร้อมใช้งานแล้ว
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <Label className="text-sm font-medium text-blue-800 mb-2 block">
                  ลิงค์สำหรับนักศึกษา
                </Label>
                <div className="flex gap-2">
                  <Input 
                    value={generatedLink} 
                    readOnly 
                    className="bg-white border-blue-300 text-sm"
                  />
                  <Button 
                    onClick={copyToClipboard} 
                    variant="outline" 
                    size="sm"
                    className="border-blue-300 text-blue-600 hover:bg-blue-50"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                {copied && (
                  <p className="text-sm text-green-600 mt-2">✅ คัดลอกลิงค์แล้ว!</p>
                )}
              </div>

              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                <h3 className="font-medium text-amber-800 mb-2">📋 วิธีใช้งาน:</h3>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>1. คัดลอกลิงค์ข้างต้น</li>
                  <li>2. ส่งให้นักศึกษาในกลุ่มเรียน</li>
                  <li>3. นักศึกษาจะสามารถลงทะเบียนและทำแบบทดสอบได้</li>
                  <li>4. คุณสามารถดูผลการทดสอบในหน้า "จัดการกลุ่มเรียน"</li>
                </ul>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={() => router.push('/instructor/classes')}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  ดูกลุ่มเรียน
                </Button>
                <Button 
                  onClick={() => {
                    setGeneratedLink('')
                    setFormData({
                      sectionCode: '',
                      sectionName: '',
                      instructorName: '',
                      semester: '1',
                      academicYear: '2567',
                      subject: '',
                      description: ''
                    })
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  สร้างกลุ่มใหม่
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-gray-800">
              สร้างกลุ่มเรียนใหม่
            </CardTitle>
            <CardDescription className="text-center">
              สร้างลิงค์สำหรับให้นักศึกษาเข้าร่วมกลุ่มเรียน
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sectionCode">รหัสกลุ่ม *</Label>
                  <Input
                    id="sectionCode"
                    value={formData.sectionCode}
                    onChange={(e) => handleInputChange('sectionCode', e.target.value)}
                    placeholder="เช่น SEC01"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="sectionName">ชื่อกลุ่ม *</Label>
                  <Input
                    id="sectionName"
                    value={formData.sectionName}
                    onChange={(e) => handleInputChange('sectionName', e.target.value)}
                    placeholder="เช่น กลุ่มที่ 1"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="subject">วิชา *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => handleInputChange('subject', e.target.value)}
                  placeholder="เช่น การออกกำลังกายเพื่อสุขภาพ"
                  required
                />
              </div>

              <div>
                <Label htmlFor="instructorName">ชื่ออาจารย์ *</Label>
                <Input
                  id="instructorName"
                  value={formData.instructorName}
                  onChange={(e) => handleInputChange('instructorName', e.target.value)}
                  placeholder="เช่น อาจารย์สมชาย"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="semester">ภาคเรียน</Label>
                  <Select 
                    value={formData.semester} 
                    onChange={(e) => handleInputChange('semester', e.target.value)}
                  >
                    <option value="1">ภาคเรียนที่ 1</option>
                    <option value="2">ภาคเรียนที่ 2</option>
                    <option value="3">ภาคเรียนที่ 3</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="academicYear">ปีการศึกษา</Label>
                  <Select 
                    value={formData.academicYear} 
                    onChange={(e) => handleInputChange('academicYear', e.target.value)}
                  >
                    <option value="2567">2567</option>
                    <option value="2568">2568</option>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">รายละเอียดเพิ่มเติม</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="เช่น การทดสอบสมรรถภาพทางกาย 5 รายการ"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                disabled={loading}
              >
                {loading ? 'กำลังสร้าง...' : 'สร้างกลุ่มเรียน'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}