# 🏃‍♂️ WTH Fitness App

ระบบประเมินสมรรถภาพทางกายสำหรับนักศึกษา พัฒนาด้วย Next.js 15, TypeScript และ Supabase

## ✨ คุณสมบัติหลัก

### 👥 สำหรับนักศึกษา
- **ลงทะเบียนเข้าร่วมคลาส** ด้วยรหัสคลาสเรียน
- **เข้าสู่ระบบ** ด้วยรหัสนักศึกษาและรหัสผ่านที่ได้รับทางอีเมล
- **ทำการทดสอบสมรรถภาพ** 5 แบบ:
  - 📊 ดัชนีมวลกาย (BMI)
  - 🤸 นั่งก้มตัวไปข้างหน้า (ความยืดหยุ่น)
  - ✊ แรงบีบมือ (ความแข็งแรงมือ)
  - 🪑 ลุกนั่งจากเก้าอี้ (ความแข็งแรงขา)
  - ❤️ ทดสอบการเต้นของหัวใจ (ความแข็งแรงระบบหัวใจ)
- **ดูผลการประเมิน** และความก้าวหน้าในแดชบอร์ด

### 👨‍🏫 สำหรับอาจารย์
- **สร้างคลาสเรียน** และจัดการข้อมูลนักศึกษา
- **ดูรายงานผลการทดสอบ** แบบรายบุคคลและรายคลาส
- **ส่งรหัสผ่านทางอีเมล** ให้นักศึกษาอัตโนมัติ
- **ติดตามความก้าวหน้า** ของนักศึกษาในแต่ละการทดสอบ

### 🔐 สำหรับผู้ดูแลระบบ
- **จัดการผู้ใช้** และข้อมูลระบบ
- **ดูสถิติการใช้งาน** ทั้งระบบ

## 🛠️ เทคโนโลยีที่ใช้

### Frontend
- **Next.js 15** - React Framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS Framework
- **React Hook Form** - Form management
- **Lucide React** - Icon library
- **Zod** - Schema validation

### Backend & Database
- **Supabase** - Backend-as-a-service
- **PostgreSQL** - Database
- **Row Level Security** - Database security

### UI Components
- **shadcn/ui** - Modern React components
- **Custom gradient designs** - Beautiful visual interface

## 🚀 การติดตั้งและเริ่มใช้งาน

### 1. Clone โปรเจกต์
```bash
git clone <repository-url>
cd wth-fitness-app
```

### 2. ติดตั้ง Dependencies
```bash
npm install
# หรือ
yarn install
# หรือ
pnpm install
```

### 3. ตั้งค่าตัวแปรสภาพแวดล้อม
สร้างไฟล์ `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. ตั้งค่าฐานข้อมูล Supabase
1. สร้างโปรเจกต์ใหม่ใน [Supabase](https://supabase.com)
2. รันไฟล์ SQL ใน `supabase/demo-install.sql` ในเครื่องมือ SQL Editor
3. ตั้งค่า Authentication providers ตามต้องการ

### 5. รันเซิร์ฟเวอร์พัฒนา
```bash
npm run dev
# หรือ
yarn dev
# หรือ
pnpm dev
```

เปิด [http://localhost:3000](http://localhost:3000) ในเบราว์เซอร์

## 📁 โครงสร้างโปรเจกต์

```
├── app/                          # App Router (Next.js 13+)
│   ├── admin/                    # หน้าผู้ดูแลระบบ
│   ├── api/                      # API Routes
│   ├── auth/                     # Authentication pages
│   ├── instructor/               # หน้าอาจารย์
│   ├── student/                  # หน้านักศึกษา
│   │   ├── dashboard/            # แดชบอร์ดนักศึกษา
│   │   ├── join/                 # ลงทะเบียนเข้าคลาส
│   │   └── login/                # เข้าสู่ระบบนักศึกษา
│   └── tests/                    # หน้าการทดสอบสมรรถภาพ
│       ├── bmi/                  # ทดสอบ BMI
│       ├── sit-and-reach-new/    # ทดสอบความยืดหยุ่น
│       ├── hand-grip-new/        # ทดสอบแรงบีบมือ
│       ├── chair-stand-new/      # ทดสอบลุกนั่งเก้าอี้
│       └── step-test-new/        # ทดสอบหัวใจ
├── components/                   # React Components
│   ├── ui/                       # shadcn/ui components
│   └── app/                      # Custom app components
├── domain/                       # Business logic
├── lib/                          # Utility functions
│   ├── supabase/                 # Supabase client
│   ├── email.ts                  # Email utilities
│   └── validation.ts             # Form validation schemas
├── supabase/                     # Database schemas & migrations
├── i18n/                         # Internationalization
└── templates/                    # PDF templates
```

## 🎨 คุณสมบัติ UI/UX

- **Responsive Design** - รองรับทุกขนาดหน้าจอ
- **Gradient Backgrounds** - ดีไซน์สีไล่สวยงาม
- **Loading States** - สถานะโหลดที่ราบรื่น
- **Success Animations** - แอนิเมชันเมื่อสำเร็จ
- **Error Handling** - จัดการข้อผิดพลาดที่เป็นมิตร
- **Multi-language Support** - รองรับไทย/อังกฤษ

## 🔒 ความปลอดภัย

- **Row Level Security** ใน Supabase
- **Email-based Authentication** - รหัสผ่านส่งทางอีเมล
- **Session Management** - จัดการ session ในฝั่ง client
- **Input Validation** - ตรวจสอบข้อมูลด้วย Zod

## 📊 ฐานข้อมูล

### ตารางหลัก
- **students** - ข้อมูลนักศึกษา
- **test_results** - ผลการทดสอบสมรรถภาพ
- **class_sections** - ข้อมูลคลาสเรียน
- **admins** - ข้อมูลผู้ดูแลระบบ

### การทดสอบที่รองรับ
| Test Type | Description | Metrics |
|-----------|-------------|---------|
| `bmi` | ดัชนีมวลกาย | BMI value, category |
| `sit-reach` | ความยืดหยุ่น | Distance (cm) |
| `hand-grip` | แรงบีบมือ | Strength (kg) |
| `chair-stand` | ความแข็งแรงขา | Repetitions |
| `step-test` | ความแข็งแรงหัวใจ | Heart rate recovery |

## 🚀 การ Deploy

### Vercel (แนะนำ)
```bash
npm run build
vercel --prod
```

### Manual Deployment
```bash
npm run build
npm start
```

## 📝 การใช้งาน

### สำหรับอาจารย์
1. เข้าสู่ระบบที่ `/instructor/login`
2. สร้างคลาสเรียนใหม่
3. แชร์รหัสคลาสให้นักศึกษา
4. ดูรายงานผลการทดสอบ

### สำหรับนักศึกษา
1. ลงทะเบียนด้วยรหัสคลาสที่ `/student/join/[classCode]`
2. ตรวจสอบอีเมลเพื่อรับรหัสผ่าน
3. เข้าสู่ระบบที่ `/student/login`
4. ทำการทดสอบสมรรถภาพ 5 แบบ
5. ดูผลการประเมินในแดชบอร์ด

## 🧪 การทดสอบ

```bash
# Unit tests
npm run test

# E2E tests
npm run e2e

# Type checking
npm run typecheck

# Linting
npm run lint
```

## 📋 Scripts ที่มีให้ใช้

- `npm run dev` — เริ่มเซิร์ฟเวอร์พัฒนา
- `npm run build` — สร้าง build สำหรับ production
- `npm run start` — เริ่ม production server
- `npm run lint` — รัน ESLint
- `npm run format` — รัน Prettier
- `npm run typecheck` — ตรวจสอบ TypeScript
- `npm run test` — รัน unit tests (Vitest)
- `npm run e2e` — รัน e2e tests (Playwright)
- `npm run seed` — seed ข้อมูลเริ่มต้นเข้า Supabase

## 🤝 การพัฒนาและ Contributing

1. Fork repository
2. สร้าง feature branch (`git checkout -b feature/amazing-feature`)
3. Commit การเปลี่ยนแปลง (`git commit -m 'Add amazing feature'`)
4. Push ไปยัง branch (`git push origin feature/amazing-feature`)
5. เปิด Pull Request

## 📄 License

โปรเจกต์นี้อยู่ภายใต้ MIT License

## 🎯 Features ที่เด่น

### 💎 Beautiful UI Design
- Modern gradient backgrounds
- Smooth animations and transitions
- Mobile-first responsive design
- Dark/Light mode support

### 🔐 Secure Authentication
- Email-based password system
- Automatic password generation
- Session management
- Role-based access control

### 📊 Comprehensive Testing
- 5 fitness tests with real-time calculations
- Progress tracking and history
- Detailed assessment reports
- PDF export capabilities

### 🌐 Multi-language Support
- Thai and English interface
- Localized content and instructions
- Cultural appropriate design elements

## 👥 ผู้พัฒนา

- **Frontend Development** - Next.js, TypeScript, Tailwind CSS
- **Backend Development** - Supabase, PostgreSQL
- **UI/UX Design** - Modern gradient design system
- **Email System** - Automated password delivery

## 📞 การสนับสนุน

หากมีคำถามหรือต้องการความช่วยเหลือ:
- สร้าง Issue ใน GitHub
- ติดต่อทีมพัฒนา

---

🎯 **WTH Fitness App** - ระบบประเมินสมรรถภาพที่ทันสมัย สวยงาม และใช้งานง่าย

*Built with ❤️ using Next.js 15, TypeScript, and Supabase*