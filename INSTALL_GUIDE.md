# ระบบประเมินสมรรถภาพทางกาย (WTH Fitness App)

## การติดตั้งและใช้งาน

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. ตั้งค่า Supabase Database

#### 2.1 สร้างโปรเจกต์ใน Supabase
1. ไปที่ [supabase.com](https://supabase.com) และสร้างโปรเจกต์ใหม่
2. คัดลอก URL และ API Keys

#### 2.2 อัพเดตไฟล์ .env.local
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=mail.rmutt.ac.th
NEXT_PUBLIC_AUTH_REDIRECT_URL=http://localhost:3000/auth/callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

#### 2.3 ตั้งค่า Authentication ใน Supabase Dashboard
1. ไปที่ Authentication → Settings → URL Configuration
2. ตั้งค่า Site URL: `http://localhost:3000`
3. เพิ่ม Redirect URLs: `http://localhost:3000/auth/callback`

#### 2.4 รันคำสั่ง SQL
1. ไปที่ SQL Editor ใน Supabase Dashboard
2. รัน `supabase/init-database.sql` ก่อน
3. รัน `supabase/sample-data.sql` เพื่อเพิ่มข้อมูลตัวอย่าง

### 3. รันระบบ
```bash
npm run dev
```

เปิดเบราว์เซอร์ไปที่ http://localhost:3000

## การใช้งาน

### สำหรับนักศึกษา:
1. กดปุ่ม "เข้าสู่ระบบนักศึกษา"
2. ใส่อีเมล์ที่ลงท้ายด้วย @mail.rmutt.ac.th
3. เช็คอีเมล์และกดลิงก์ Magic Link
4. ลงทะเบียนข้อมูลส่วนตัว (รหัสนักศึกษา, ชื่อ, เลขที่, กลุ่มเรียน)
5. ทำการทดสอบสมรรถภาพทั้ง 5 แบบ:
   - ดัชนีมวลกาย (BMI)
   - นั่งก้มตัวไปข้างหน้า (Sit & Reach)
   - แรงบีบมือ (Hand Grip)
   - ยืนนั่งจากเก้าอี้ (Chair Stand)
   - ทดสอบก้าวขึ้นลง (Step Test)

### สำหรับอาจารย์:
1. กดปุ่ม "เข้าสู่ระบบอาจารย์"
2. ใช้ข้อมูลเข้าสู่ระบบ:
   - ชื่อผู้ใช้: **Admin**
   - รหัสผ่าน: **1234**
3. ดูรายชื่อนักศึกษาและสถานะการทดสอบ
4. เลือกกลุ่มเรียน/ภาคเรียนที่ต้องการ
5. ส่งออกข้อมูลเป็นไฟล์ CSV

## ฟีเจอร์หลัก

### สำหรับนักศึกษา:
- ✅ ระบบลงทะเบียนด้วยข้อมูลส่วนตัว
- ✅ Dashboard แสดงความคืบหน้าการทดสอบ
- ✅ การทดสอบสมรรถภาพ 5 แบบ
- ✅ บันทึกและแสดงผลการทดสอบ
- ✅ UI/UX ที่สวยงามและใช้งานง่าย

### สำหรับอาจารย์:
- ✅ ระบบจัดการชั้นเรียนตามกลุ่ม/ภาคเรียน
- ✅ ดูรายชื่อและสถานะการทดสอบของนักศึกษา
- ✅ สถิติสรุปการทดสอบ (เสร็จ/ไม่เสร็จ/ยังไม่เริ่ม)
- ✅ ส่งออกข้อมูลเป็น CSV
- ✅ Progress tracking แบบ real-time

### ระบบรักษาความปลอดภัย:
- ✅ Magic Link Authentication
- ✅ Row Level Security (RLS)
- ✅ Email domain restriction
- ✅ Session management

## ข้อมูลตัวอย่าง

ระบบมีข้อมูลนักศึกษาตัวอย่าง 10 คน:
1. สมชาย ใจดี (รหัส: 65001234567)
2. สมหญิง รักเรียน (รหัส: 65001234568)
3. วิชัย มานะดี (รหัส: 65001234569)
4. พรรณี สุขใส (รหัส: 65001234570) - ทำการทดสอบครบทั้ง 5 แบบ
5. กิตติ เจริญดี (รหัส: 65001234571)
6. นิตยา มั่นคง (รหัส: 65001234572)
7. ประเสริฐ ดีใจ (รหัส: 65001234573)
8. มาลัย งดงาม (รหัส: 65001234574)
9. อานันท์ สบายดี (รหัส: 65001234575)
10. วารี ใสสะอาด (รหัส: 65001234576)

## โครงสร้างโปรเจกต์

```
├── app/
│   ├── admin/login/          # หน้าเข้าสู่ระบบอาจารย์
│   ├── auth/
│   │   ├── login/           # หน้าเข้าสู่ระบบนักศึกษา
│   │   └── callback/        # Auth callback
│   ├── instructor/classes/   # หน้าจัดการชั้นเรียน
│   ├── student/
│   │   ├── dashboard/       # Dashboard นักศึกษา
│   │   └── register/        # ลงทะเบียนนักศึกษา
│   └── tests/              # หน้าการทดสอบต่างๆ
├── components/ui/          # UI Components
├── lib/                   # Library และ utilities
└── supabase/             # Database schemas และ sample data
```

## การแก้ไขปัญหา

### ปัญหา PowerShell Execution Policy
หากไม่สามารถรัน npm ได้ ใช้คำสั่ง:
```bash
cmd /c "npm run dev"
```

### ปัญหา Magic Link ไม่ทำงาน
1. เช็คการตั้งค่า Redirect URLs ใน Supabase
2. ตรวจสอบ .env.local
3. ใช้อีเมล์ที่ลงท้ายด้วย @mail.rmutt.ac.th เท่านั้น

### ปัญหาการลงทะเบียนนักศึกษา
1. ตรวจสอบว่าได้รัน SQL schema แล้ว
2. เช็ค console error สำหรับรายละเอียด
3. ตรวจสอบ RLS policies ใน Supabase

## License

MIT License