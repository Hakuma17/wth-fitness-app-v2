// Email service for demo purposes
// In production, you would use a real email service like SendGrid, Nodemailer, etc.

export interface EmailData {
  to: string
  subject: string
  html: string
}

export const sendEmail = async (emailData: EmailData): Promise<boolean> => {
  // For demo purposes, we'll just log the email
  console.log('📧 Email sent successfully!')
  console.log('To:', emailData.to)
  console.log('Subject:', emailData.subject)
  console.log('Content:', emailData.html)
  
  // In production, you would implement actual email sending here
  // Example with SendGrid:
  // const response = await fetch('/api/send-email', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(emailData)
  // })
  // return response.ok
  
  return true // Always return true for demo
}

export const generatePasswordResetEmail = (
  studentName: string,
  studentId: string,
  passwordCode: string,
  className: string
): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>รหัสผ่านเข้าระบบประเมินสมรรถภาพ</title>
      <style>
        body { font-family: 'Sarabun', Arial, sans-serif; background-color: #f7fafc; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { padding: 30px; }
        .password-box { background: #edf2f7; border: 2px solid #cbd5e0; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
        .password-code { font-size: 32px; font-weight: bold; color: #2d3748; letter-spacing: 3px; font-family: monospace; }
        .info-box { background: #e6fffa; border-left: 4px solid #38b2ac; padding: 15px; margin: 20px 0; }
        .footer { background: #f7fafc; padding: 20px; text-align: center; color: #718096; font-size: 14px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #4299e1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏃‍♂️ WTH Fitness App</h1>
          <p>ระบบประเมินสมรรถภาพทางกาย</p>
        </div>
        
        <div class="content">
          <h2>สวัสดี ${studentName}</h2>
          <p>คุณได้ลงทะเบียนเข้าร่วมกลุ่มเรียน <strong>${className}</strong> เรียบร้อยแล้ว</p>
          
          <div class="info-box">
            <strong>📋 ข้อมูลของคุณ:</strong><br>
            รหัสนักศึกษา: ${studentId}<br>
            อีเมล์: ${studentId}@mail.rmutt.ac.th
          </div>
          
          <p>รหัสผ่านสำหรับเข้าสู่ระบบ:</p>
          <div class="password-box">
            <div class="password-code">${passwordCode}</div>
            <p style="margin: 10px 0 0 0; color: #718096; font-size: 14px;">
              เก็บรหัสนี้ไว้ใช้เข้าสู่ระบบ
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/student/login" class="button">
              เข้าสู่ระบบทำแบบทดสอบ
            </a>
          </div>
          
          <div class="info-box">
            <strong>🎯 ขั้นตอนต่อไป:</strong><br>
            1. คลิกปุ่ม "เข้าสู่ระบบทำแบบทดสอบ" ข้างต้น<br>
            2. ใส่รหัสนักศึกษาและรหัสผ่านที่ได้รับ<br>
            3. ทำแบบทดสอบสมรรถภาพทางกาย 5 รายการ<br>
            4. ดูผลการประเมินและคำแนะนำ
          </div>
          
          <p><strong>⚠️ สำคัญ:</strong> โปรดเก็บรหัสผ่านนี้ไว้ เพื่อใช้เข้าสู่ระบบในครั้งต่อไป</p>
        </div>
        
        <div class="footer">
          <p>อีเมล์นี้ส่งโดยอัตโนมัติ กรุณาอย่าตอบกลับ</p>
          <p>มหาวิทยาลัยเทคโนโลยีราชมงคลธัญบุรี</p>
        </div>
      </div>
    </body>
    </html>
  `
}