import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/client'
import { sendEmail, generatePasswordResetEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const { studentId } = await request.json()

    if (!studentId) {
      return NextResponse.json(
        { error: 'กรุณาระบุรหัสนักศึกษา' },
        { status: 400 }
      )
    }

    const supabase = createClient()

    // ตรวจสอบว่านักศึกษามีอยู่จริง
    const { data: student, error: findError } = await supabase
      .from('students')
      .select('*')
      .eq('student_id', studentId)
      .eq('is_active', true)
      .single()

    if (findError || !student) {
      return NextResponse.json(
        { error: 'ไม่พบรหัสนักศึกษานี้ในระบบ' },
        { status: 404 }
      )
    }

    // สร้างรหัสผ่านใหม่
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase()

    // อัปเดตรหัสผ่านในฐานข้อมูล
    const { error: updateError } = await supabase
      .from('students')
      .update({ password_code: newCode, updated_at: new Date().toISOString() })
      .eq('student_id', studentId)

    if (updateError) {
      throw updateError
    }

    // ดึงข้อมูลกลุ่มเรียน
    const { data: classInfo } = await supabase
      .from('class_sections')
      .select('*')
      .eq('class_code', student.class_code)
      .single()

    // ส่งอีเมล์รหัสผ่านใหม่
    const emailContent = generatePasswordResetEmail(
      `${student.first_name} ${student.last_name}`,
      student.student_id,
      newCode,
      classInfo?.subject || 'กลุ่มเรียน'
    )

    const emailSent = await sendEmail({
      to: student.email,
      subject: `รหัสผ่านใหม่ - ${classInfo?.subject || 'WTH Fitness App'}`,
      html: emailContent
    })

    if (!emailSent) {
      throw new Error('ไม่สามารถส่งอีเมล์ได้')
    }

    return NextResponse.json({
      success: true,
      message: 'ส่งรหัสผ่านใหม่ไปยังอีเมล์เรียบร้อยแล้ว',
      email: student.email
    })

  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน' },
      { status: 500 }
    )
  }
}