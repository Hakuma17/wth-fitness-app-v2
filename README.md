# WTH Fitness App

Weight Training for Health (WTH) Fitness App - แอปพลิเคชันฝึกอบรมและติดตามสมรรถภาพสำหรับผู้สูงอายุ

A comprehensive fitness tracking application built with Next.js, Supabase, and Progressive Web App (PWA) capabilities for managing fitness assessments and health metrics for elderly care and fitness programs.

## Features

- 🔐 **Secure Authentication**: Magic link email authentication with domain restrictions
- 📊 **Fitness Assessment**: Track multiple fitness metrics (BMI, flexibility, grip strength, chair stand, step test)
- 📱 **Progressive Web App**: Installable app with offline support
- 📈 **Standards-based Evaluation**: Compare results against age and gender-specific fitness standards
- 📥 **CSV Export**: Download test results by round or class for analysis
- 👥 **Multi-role Support**: Different access levels for students, instructors, and TAs
- 🔒 **Row-Level Security**: Database-level access control with Supabase RLS

## Tech Stack

- **Framework**: Next.js 15.5.4 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth (Magic Links)
- **PWA**: Service Worker + Web Manifest

## Getting Started

### Prerequisites

- Node.js 18+ or npm/yarn/pnpm/bun
- A Supabase account and project

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Service role key (for scripts only - DO NOT expose to client)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Auth Configuration
NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=your-university.ac.th
```

See `.env.example` for a template.

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Hakuma17/wth-fitness-app.git
cd wth-fitness-app
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
# or
yarn install
```

3. Set up your environment variables (see above)

4. Run database migrations in your Supabase project:
   - Navigate to the SQL Editor in your Supabase dashboard
   - Run each migration file in `supabase/migrations/` in order (001 through 007)

5. Import fitness standards data:
```bash
npm run import:standards
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Building for Production

```bash
npm run build
npm run start
```

### Linting

```bash
npm run lint
```

## PWA Features

The app includes Progressive Web App capabilities:

- **Installable**: Users can install the app on their devices
- **Offline Support**: Service worker provides basic offline functionality
- **App-like Experience**: Standalone display mode with custom theme colors

To test PWA features:
1. Build and run in production mode
2. Open DevTools → Application tab
3. Check "Manifest" and "Service Workers" sections
4. Use Lighthouse to audit PWA compliance

## Authentication

The app uses Supabase Auth with magic link authentication:

- Users log in by entering their email
- A magic link is sent to their email
- Email domain can be restricted via `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN`
- Sessions are managed automatically by Supabase

### Email Domain Restriction

To restrict authentication to specific email domains (e.g., university emails):

1. Set `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=your-domain.edu` in your environment
2. Only emails from `@your-domain.edu` will be accepted
3. Users see a helpful error message if they use the wrong domain

## Data Export

Export test results as CSV files:

### By Round ID
```
GET /api/export?round_id=<uuid>
```

### By Class ID
```
GET /api/export?class_id=<uuid>
```

The exported CSV includes:
- Student information (code, name, gender, date of birth)
- Test round details (label, date)
- Measurements (height, weight, calculated BMI)
- Fitness test results (sit & reach, grip strength, chair stand, 3-min step)
- Notes

## Fitness Standards

The app uses age and gender-specific fitness standards stored in the database.

### Metrics Tracked

1. **BMI** (Body Mass Index): kg/m²
2. **Sit & Reach**: Flexibility test in cm
3. **Hand Grip**: Grip strength in kg
4. **Chair Stand (60s)**: Number of stands in 60 seconds
5. **3-Minute Step Test**: Number of steps completed

### Performance Levels

- Excellent
- Good
- Average
- Low
- Very Low

### Managing Standards

Standards are imported from CSV files in `supabase/seed/standards/`:

```bash
npm run import:standards
```

This operation is idempotent - you can run it multiple times safely. See `supabase/seed/standards/README.md` for detailed documentation on the CSV format and import process.

## Database Schema

The app uses PostgreSQL with Row-Level Security (RLS) policies:

### Tables

- **users**: User profiles (students, instructors, TAs)
- **classes**: Training classes
- **enrollments**: Student enrollments in classes
- **test_rounds**: Testing rounds within classes
- **test_results**: Individual test results
- **standards**: Fitness standards for evaluation

### RLS Policies

- Students can view/edit only their own results
- Instructors can view/edit results for their classes
- Standards are readable by all authenticated users
- See `supabase/migrations/006_rls.sql` for complete policy definitions

## Project Structure

```
wth-fitness-app/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Auth-related pages
│   │   └── login/           # Login page
│   ├── (dashboard)/         # Protected dashboard routes
│   │   ├── instructor/      # Instructor-specific pages
│   │   └── student/         # Student-specific pages
│   ├── api/                 # API routes
│   │   ├── export/          # CSV export endpoint
│   │   └── results/         # Test results CRUD
│   ├── layout.tsx           # Root layout with PWA metadata
│   └── page.tsx             # Home page
├── components/              # React components
│   ├── forms/              # Form components
│   └── RegisterSW.tsx      # Service worker registration
├── lib/                     # Utility libraries
│   ├── csv.ts              # CSV generation utilities
│   ├── standards.ts        # Standards calculation utilities
│   └── supabase/           # Supabase client helpers
│       ├── client.ts       # Client-side helper
│       └── server.ts       # Server-side helper
├── public/                  # Static assets
│   ├── manifest.webmanifest # PWA manifest
│   └── service-worker.js   # Service worker
├── scripts/                 # Utility scripts
│   └── import-standards.ts # Standards import script
└── supabase/               # Supabase configuration
    ├── migrations/         # Database migrations
    └── seed/              # Seed data
        └── standards/     # Fitness standards CSVs
```

## API Reference

### POST /api/results

Create or update test results for a user.

**Body:**
```json
{
  "round_id": "uuid",
  "height_cm": 170.5,
  "weight_kg": 65.2,
  "sit_reach_cm": 25.0,
  "grip_kg": 35.0,
  "chair60_count": 20,
  "step3min_count": 85,
  "notes": "Optional notes"
}
```

### GET /api/export

Export test results as CSV.

**Query Parameters:**
- `round_id` (optional): UUID of specific test round
- `class_id` (optional): UUID of class (exports all rounds in class)

At least one parameter is required.

**Response:** CSV file download

## Contributing

This project is part of a university fitness program. For contributions or questions, please contact the project maintainers.

## License

This project is private and proprietary.

## Support

For issues or questions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Contact the development team

---

Built with ❤️ for health and fitness education
