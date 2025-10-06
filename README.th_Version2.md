# 🏃‍♂️ WTH Fitness App (ระบบประเมินสมรรถภาพทางกายสำหรับนักเรียน)

แอปพลิเคชันประเมินสมรรถภาพทางกายแบบครบวงจรสำหรับนักเรียน รองรับหลายบทบาท (นักเรียน / ผู้สอน / ผู้ดูแลระบบ) พัฒนาโดยใช้ Next.js 15, TypeScript และ Supabase ออกแบบให้ใช้งานง่าย ปลอดภัย สวยงาม และรองรับสองภาษา (ไทย / อังกฤษ)

---

## ✨ คุณสมบัติเด่น

### 👥 สำหรับนักเรียน
- ลงทะเบียนเข้าชั้นเรียนด้วย Class Code
- รับรหัสผ่านอัตโนมัติผ่านอีเมล (Email-based Authentication)
- แบบทดสอบสมรรถภาพ 5 รายการ:
  - 📊 ดัชนีมวลกาย (BMI)
  - 🤸 นั่งเอื้อม (Sit-and-Reach) — ความยืดหยุ่น
  - ✊ แรงบีบมือ (Hand Grip Strength)
  - 🪑 ทดสอบลุก–นั่งจากเก้าอี้ (Chair Stand Test) — ความแข็งแรง/ทนทานช่วงล่าง
  - ❤️ Step Test — สมรรถภาพระบบไหลเวียน/หัวใจ
- ติดตามความก้าวหน้า (Progress Tracking) และดูผลบนแดชบอร์ด

### 👨‍🏫 สำหรับผู้สอน (Instructor)
- จัดการชั้นเรียนและดูสถานะนักเรียน
- รายงานรายบุคคลและรายชั้น (Individual & Class Reports)
- ระบบส่งรหัสผ่านอัตโนมัติทางอีเมล
- ตรวจสอบพัฒนาการของนักเรียนในทุกการทดสอบ

### 🔐 สำหรับผู้ดูแลระบบ (Administrator)
- จัดการผู้ใช้และระบบรวม
- วิเคราะห์การใช้งานและรายงาน (Usage Analytics)

---

## 🛠️ เทคโนโลยีที่ใช้

### Frontend
- Next.js 15 (App Router)
- TypeScript (Type Safety)
- Tailwind CSS (Utility-first)
- React Hook Form (จัดการฟอร์ม)
- Lucide React (ชุดไอคอน)
- Zod (ตรวจสอบ Schema)

### Backend & Database
- Supabase (Auth + Database + Storage)
- PostgreSQL + Row Level Security (RLS)
- ระบบอีเมลแจ้งเตือนอัตโนมัติ

### UI/UX
- shadcn/ui (คอมโพเนนต์สมัยใหม่)
- ชุดออกแบบ Gradient
- Responsive Design (รองรับมือถือเต็มรูปแบบ)

---

## 🚀 เริ่มต้นใช้งาน (Quick Start)

### 1. สิ่งที่ต้องมี
- Node.js 18+
- npm / yarn / pnpm
- บัญชี Supabase

### 2. ติดตั้ง
```bash
git clone <repository-url>
cd wth-fitness-app
npm install
```

### 3. ตั้งค่า Environment
สร้างไฟล์ `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. ตั้งค่า Database
1. สร้างโปรเจ็กต์ใน Supabase  
2. รันไฟล์ SQL ตัวอย่าง (`supabase/demo-install.sql`)  
3. ตั้งค่า Authentication Provider ตามต้องการ

### 5. โหมดพัฒนา
```bash
npm run dev
```
เปิด: http://localhost:3000

---

## 📁 โครงสร้างโปรเจ็กต์ (Project Structure)

```text
app/                      # Next.js App Router
  admin/                  # แดชบอร์ดผู้ดูแลระบบ
  api/                    # API routes
  auth/                   # การยืนยันตัวตน
  instructor/             # พื้นที่ผู้สอน
  student/                # พื้นที่นักเรียน
    dashboard/            # แดชบอร์ดนักเรียน
    join/                 # ลงทะเบียนด้วย Class Code
    login/                # หน้าล็อกอินนักเรียน
  tests/                  # หน้าทดสอบสมรรถภาพ
    bmi/
    sit-and-reach-new/
    hand-grip-new/
    chair-stand-new/
    step-test-new/
components/               # คอมโพเนนต์ React
lib/                      # ยูทิลิตี้และการตั้งค่า
supabase/                 # สคีมาฐานข้อมูล
i18n/                     # ไฟล์ภาษาสำหรับแปล
```

---

## 🎨 ด้านการออกแบบ (Design Features)
- UI Gradient โมเดิร์น
- รองรับทุกอุปกรณ์
- มีสถานะ Loading / Success / Error ที่ชัดเจน
- แอนิเมชันลื่นไหล
- รองรับ 2 ภาษา (ไทย/อังกฤษ)

---

## 🔒 ความปลอดภัย (Security Features)
- Row Level Security (RLS)
- Email-based Authentication
- Session Management ที่ปลอดภัย
- ตรวจสอบข้อมูลด้วย Zod
- การกำหนดสิทธิ์ตามบทบาท (Role-based Access Control)

---

## 📊 โครงสร้างฐานข้อมูล (Database Schema)

### ตารางหลัก (Core Tables)
- students — ข้อมูลนักเรียน / credential
- test_results — เก็บผลการทดสอบและการประเมิน
- class_sections — จัดการชั้นเรียน
- admins — ผู้ดูแลระบบ

### การทดสอบที่รองรับ (Supported Tests)
| Test Type    | วัด | ผลลัพธ์ |
|--------------|-----|----------|
| bmi          | องค์ประกอบร่างกาย | ค่า BMI และหมวดหมู่ |
| sit-reach    | ความยืดหยุ่น | ระยะ (ซม.) |
| hand-grip    | ความแข็งแรงกล้ามเนื้อส่วนบน | ค่าแรง (กก.) |
| chair-stand  | ความทนทานกล้ามเนื้อขา | จำนวนครั้ง |
| step-test    | สมรรถภาพระบบหัวใจ | การฟื้นตัวอัตราการเต้นหัวใจ |

---

## 📋 สคริปต์ (Available Scripts)
| คำสั่ง | อธิบาย |
|--------|--------|
| `npm run dev` | รันโหมดพัฒนา |
| `npm run build` | สร้างโปรดักชัน |
| `npm run start` | รันในโหมดโปรดักชัน |
| `npm run lint` | ตรวจโค้ดด้วย ESLint |
| `npm run format` | จัดรูปแบบด้วย Prettier |
| `npm run typecheck` | ตรวจ TypeScript |
| `npm run test` | Unit Tests (Vitest) |
| `npm run e2e` | E2E Tests (Playwright) |

---

## 🚀 Deployment

### Vercel (แนะนำ)
```bash
npm run build
vercel --prod
```

### Manual
```bash
npm run build
npm start
```

---

## 📝 วิธีใช้งาน (Usage Guide)

### ผู้สอน (Instructor)
1. ล็อกอิน: `/instructor/login`
2. สร้าง Class
3. แจก Class Code ให้นักเรียน
4. ดูผลและสร้างรายงาน

### นักเรียน (Student)
1. สมัคร: `/student/join/[classCode]`
2. ตรวจอีเมลเพื่อรับรหัสผ่าน
3. ล็อกอิน: `/student/login`
4. ทำทั้ง 5 การทดสอบ
5. ดูผลรวมใน Dashboard

---

## 🧪 การทดสอบ (Testing)
```bash
npm run test      # Unit tests
npm run e2e       # E2E tests
npm run typecheck # ตรวจ TypeScript
```

---

## 🤝 การมีส่วนร่วม (Contributing)
1. Fork repository
2. สร้าง branch ใหม่: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. เปิด Pull Request

---

## 📄 ใบอนุญาต (License)
MIT License

---

## 🎯 จุดเด่น (Key Highlights)

### 💎 ประสบการณ์ผู้ใช้
- Gradient สวยงาม
- แอนิเมชันนุ่มนวล
- ใช้งานง่าย
- รองรับมือถือ

### 🔐 มั่นคงและปลอดภัย
- ระบบล็อกอินอีเมล + รหัสผ่านอัตโนมัติ
- Session ปลอดภัย
- นโยบายระดับฐานข้อมูล (RLS)

### 📊 การประเมินครอบคลุม
- 5 การทดสอบเชิงวิชาการ
- คำนวณเรียลไทม์
- ติดตามพัฒนาการ
- วิเคราะห์ผลเชิงลึก

### 🌐 รองรับสากล
- ไทย / อังกฤษ
- โครงสร้าง i18n ขยายง่าย

---

## 👥 ทีมพัฒนา
- Frontend: Next.js, TypeScript, Tailwind
- Backend: Supabase, PostgreSQL
- Design: Gradient System
- Integration: Email Automation & PDF Reports

---

## 📞 สนับสนุน (Support)
- เปิด Issue ใน GitHub
- ติดต่อทีมพัฒนา (ถ้าระบุช่องทาง)

---

## PDF Reports
- รายงานบุคคล: `GET /api/report/individual?name=Student`
- รายงานชั้นเรียน: `GET /api/report/class?class=WTH+1/2568+A`

---

## มาตรฐาน (Standards)
ข้อมูลมาตรฐานในเดโมเป็น Placeholder  
หากใช้มาตรฐานทางการ (เช่น ตารางกรมพลศึกษา 2562) ปรับที่:
- `domain/standards.ts`
- รัน `pnpm seed`

---

## QA Checklist
- [ ] TypeScript ผ่าน (`pnpm typecheck`)
- [ ] Lint & format ผ่าน
- [ ] Unit tests ผ่าน
- [ ] E2E เส้นทางหลักผ่าน
- [ ] ตั้งค่า ENV บน Vercel ครบ
- [ ] ตรวจนโยบาย RLS สำหรับ student / instructor / admin

---

🎯 WTH Fitness App — ระบบประเมินสมรรถภาพทางกายสมัยใหม่ ใช้งานง่าย ปลอดภัย และรองรับหลายภาษา  
สร้างด้วย ❤️ ด้วย Next.js 15, TypeScript, Supabase