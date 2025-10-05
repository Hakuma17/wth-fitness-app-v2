"use client"
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function sendMagicLink() {
    setLoading(true)
    const { error } = await supabaseBrowser().auth.signInWithOtp({ 
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    })
    setLoading(false)
    if (error) return toast.error(error.message)
    setSent(true)
    toast.success('Magic link sent. Check your email.')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="bg-white shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <div className="w-20 h-20 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">เข้าสู่ระบบ</CardTitle>
            <CardDescription className="text-gray-600">
              ใช้อีเมล์ของมหาวิทยาลัยเพื่อเข้าสู่ระบบ
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!sent ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    อีเมล์ <span className="text-red-500">*</span>
                  </Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="example@mail.rmutt.ac.th"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="border-gray-300 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500">
                    ใช้อีเมล์ที่ลงท้ายด้วย @mail.rmutt.ac.th เท่านั้น
                  </p>
                </div>
                <Button 
                  onClick={sendMagicLink} 
                  disabled={loading || !email} 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      กำลังส่ง...
                    </div>
                  ) : (
                    'ส่งลิงก์เข้าสู่ระบบ'
                  )}
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <div className="text-green-600 mb-2">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 1.05a3 3 0 011.68 1.68L14 13l6-6m0 0l-3.5 3.5M20 7l-3.5-3.5" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-green-800 mb-1">ส่งลิงก์เรียบร้อยแล้ว!</h3>
                  <p className="text-sm text-green-700 mb-4">
                    กรุณาเช็คอีเมล์และกดลิงก์เพื่อเข้าสู่ระบบ
                  </p>
                  <Button onClick={() => setSent(false)} variant="outline" size="sm">
                    ส่งลิงก์ใหม่
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}