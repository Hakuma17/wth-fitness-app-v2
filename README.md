# 🏃‍♂️ WTH Fitness App

A comprehensive fitness assessment system for students, built with Next.js 15, TypeScript, and Supabase.

## ✨ Key Features

### 👥 For Students
- **Class Registration** with class codes
- **Email-based Authentication** with automated password delivery
- **5 Comprehensive Fitness Tests**:
  - 📊 Body Mass Index (BMI)
  - 🤸 Sit-and-Reach (Flexibility)
  - ✊ Hand Grip Strength
  - 🪑 Chair Stand Test (Lower body strength)
  - ❤️ Step Test (Cardiovascular fitness)
- **Progress Tracking** and results dashboard

### 👨‍🏫 For Instructors
- **Class Management** and student oversight
- **Individual & Class Reports** with detailed analytics
- **Automated Email System** for password distribution
- **Student Progress Monitoring** across all tests

### 🔐 For Administrators
- **System Management** and user administration
- **Usage Analytics** and reporting

## 🛠️ Technology Stack

### Frontend
- **Next.js 15** - React Framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS Framework
- **React Hook Form** - Form management
- **Lucide React** - Icon library
- **Zod** - Schema validation

### Backend & Database
- **Supabase** - Backend-as-a-service
- **PostgreSQL** - Database with Row Level Security
- **Email Integration** - Automated notifications

### UI/UX
- **shadcn/ui** - Modern React components
- **Custom Gradient Design System** - Beautiful visual interface
- **Responsive Design** - Mobile-first approach

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ 
- npm/yarn/pnpm
- Supabase account

### 2. Installation
```bash
git clone <repository-url>
cd wth-fitness-app
npm install
```

### 3. Environment Setup
Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Database Setup
1. Create a new Supabase project
2. Run `supabase/demo-install.sql` in the SQL Editor
3. Configure authentication providers as needed

### 5. Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
├── app/                          # Next.js App Router
│   ├── admin/                    # Admin dashboard
│   ├── api/                      # API routes
│   ├── auth/                     # Authentication
│   ├── instructor/               # Instructor portal
│   ├── student/                  # Student portal
│   │   ├── dashboard/            # Student dashboard  
│   │   ├── join/                 # Class registration
│   │   └── login/                # Student login
│   └── tests/                    # Fitness tests
│       ├── bmi/                  # BMI calculator
│       ├── sit-and-reach-new/    # Flexibility test
│       ├── hand-grip-new/        # Grip strength test
│       ├── chair-stand-new/      # Lower body strength
│       └── step-test-new/        # Cardiovascular test
├── components/                   # React components
├── lib/                          # Utilities & configurations
├── supabase/                     # Database schemas
└── i18n/                         # Internationalization
```

## 🎨 Design Features

- **Modern Gradient UI** - Beautiful color schemes for each test
- **Responsive Design** - Works on all device sizes  
- **Loading States** - Smooth user experience
- **Success Animations** - Engaging feedback
- **Error Handling** - User-friendly error messages
- **Bilingual Support** - Thai/English interface

## 🔒 Security Features

- **Row Level Security** in Supabase
- **Email-based Authentication** 
- **Session Management**
- **Input Validation** with Zod schemas
- **Role-based Access Control**

## 📊 Database Schema

### Core Tables
- **students** - Student information and credentials
- **test_results** - Fitness test results and assessments
- **class_sections** - Class management
- **admins** - System administrators

### Supported Tests
| Test Type | Measures | Output |
|-----------|----------|--------|
| `bmi` | Body composition | BMI value & category |
| `sit-reach` | Flexibility | Distance in cm |
| `hand-grip` | Upper body strength | Force in kg |
| `chair-stand` | Lower body endurance | Repetitions |
| `step-test` | Cardiovascular fitness | Heart rate recovery |

## 📋 Available Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run format` — Run Prettier
- `npm run typecheck` — TypeScript checking
- `npm run test` — Unit tests (Vitest)
- `npm run e2e` — E2E tests (Playwright)

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Manual Deployment
```bash
npm run build
npm start
```

## 📝 Usage Guide

### For Instructors
1. Login at `/instructor/login`
2. Create new classes
3. Share class codes with students
4. Monitor student progress and generate reports

### For Students  
1. Register with class code at `/student/join/[classCode]`
2. Check email for login password
3. Login at `/student/login` 
4. Complete all 5 fitness assessments
5. View results in dashboard

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run E2E tests  
npm run e2e

# Type checking
npm run typecheck
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🎯 Key Highlights

### 💎 Beautiful User Experience
- Modern gradient backgrounds
- Smooth animations and transitions
- Intuitive navigation
- Mobile-optimized interface

### 🔐 Secure & Reliable
- Email-based authentication system
- Automatic password generation
- Secure session management
- Database-level security policies

### 📊 Comprehensive Assessment
- 5 scientifically-based fitness tests
- Real-time calculations and feedback
- Progress tracking over time
- Detailed performance analytics

### 🌐 Internationalization
- Bilingual interface (Thai/English)
- Localized content and instructions
- Cultural considerations in design

## 👥 Development Team

- **Frontend** - Next.js, TypeScript, Tailwind CSS
- **Backend** - Supabase, PostgreSQL  
- **Design** - Modern gradient system
- **Integration** - Email automation & PDF reports

## 📞 Support

For questions or support:
- Create an issue on GitHub
- Contact the development team

---

🎯 **WTH Fitness App** - Modern, beautiful, and user-friendly fitness assessment system

*Built with ❤️ using Next.js 15, TypeScript, and Supabase*

## Deploy
### Vercel
1) Import repo on Vercel
2) Set env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3) Build Command: `pnpm build` — Output: default
4) Ensure `app/api/report/*` runs on Node runtime (already set)

### Supabase
1) Create project
2) Execute SQL files (`schema.sql`, `policies.sql`, `seed.sql`) in SQL Editor
3) Storage: create a bucket `attachments` (public)
4) Auth: enable Email OTP/Magic Link

## PDF Reports
- Individual: `GET /api/report/individual?name=Student`
- Class: `GET /api/report/class?class=WTH+1/2568+A`

## Notes on Standards
The provided standards are placeholders for demo. Replace with the official 2019 Thai Department of Physical Education tables by updating:
- `domain/standards.ts`
- Re-run `pnpm seed`

## Project Structure
- `app/` — App Router routes/pages and API handlers
- `components/` — UI and app widgets
- `domain/` — business logic and standards config
- `lib/` — clients and validation
- `supabase/` — SQL schema, policies, and seed
- `templates/pdf/` — PDF React components

## QA Checklist
- [ ] TypeScript passes `pnpm typecheck`
- [ ] Lint/format passes `pnpm lint` and `pnpm format`
- [ ] Unit tests pass `pnpm test`
- [ ] e2e happy paths pass `pnpm dev` then `pnpm e2e`
- [ ] Env vars set on Vercel
- [ ] RLS policies validated with student/instructor/admin users

