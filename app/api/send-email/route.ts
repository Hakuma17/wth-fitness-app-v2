import { NextRequest, NextResponse } from 'next/server'import { NextRequest, NextResponse } from 'next/server'

import nodemailer from 'nodemailer'

export async function POST(request: NextRequest) {

export async function POST(request: NextRequest) {  try {

  try {    const { to, subject, html } = await request.json()

    const { email, code } = await request.json()

    // For demo purposes, we'll simulate email sending

    if (!email || !code) {    // In production, you would use a real email service like:

      return NextResponse.json(    // - SendGrid

        { error: 'Email and code are required' },    // - AWS SES

        { status: 400 }    // - Nodemailer with SMTP

      )    // - Resend

    }    // - Mailgun



    // Create transporter    console.log('📧 Sending email:')

    const transporter = nodemailer.createTransporter({    console.log('To:', to)

      host: process.env.SMTP_HOST,    console.log('Subject:', subject)

      port: parseInt(process.env.SMTP_PORT || '587'),    console.log('HTML length:', html.length)

      secure: false,

      auth: {    // Simulate API delay

        user: process.env.SMTP_USER,    await new Promise((resolve) => setTimeout(resolve, 1000))

        pass: process.env.SMTP_PASS,

      },    // Extract password code for logging

    })    const codeMatch = html.match(/<div class="password-code">([^<]+)<\/div>/)

    if (codeMatch) {

    // Send email      const passwordCode = codeMatch[1]

    await transporter.sendMail({      console.log('🔑 Generated password code:', passwordCode)

      from: process.env.SMTP_FROM,    }

      to: email,

      subject: 'รหัสผ่านสำหรับเข้าสู่ระบบ - WTH Fitness App',    // In production, replace this with actual email sending:

      html: `    /*

        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">    const response = await fetch('https://api.sendgrid.v3/mail/send', {

          <h2>รหัสผ่านสำหรับเข้าสู่ระบบ</h2>      method: 'POST',

          <p>สวัสดี,</p>      headers: {

          <p>รหัสผ่าน 6 หลักของคุณคือ:</p>        'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,

          <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0;">        'Content-Type': 'application/json'

            ${code}      },

          </div>      body: JSON.stringify({

          <p>กรุณาใช้รหัสผ่านนี้เพื่อเข้าสู่ระบบ</p>        personalizations: [{

          <p>ด้วยความเคารพ,<br>ทีม WTH Fitness App</p>          to: [{ email: to }],

        </div>          subject: subject

      `,        }],

    })        from: { email: 'noreply@yourdomain.com' },

        content: [{

    return NextResponse.json({ success: true })          type: 'text/html',

  } catch (error) {          value: html

    console.error('Error sending email:', error)        }]

    return NextResponse.json(      })

      { error: 'Failed to send email' },    })

      { status: 500 }    

    )    return NextResponse.json({ success: response.ok })

  }    */

}
    // For demo, always return success
    return NextResponse.json({
      success: true,
      message: 'Email sent successfully (demo mode)',
    })
  } catch (error) {
    console.error('Email API error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to send email' },
      { status: 500 },
    )
  }
}
