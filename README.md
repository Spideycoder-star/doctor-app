# 🏥 MediBook — Doctor Appointment Management System

A full-stack Doctor Appointment Booking System built with Next.js 14, Supabase, and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- VS Code (recommended)
- Git

### Setup (5 minutes)

```bash
# 1. Clone/navigate to project
cd doctor-app

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase URL and API key

# 4. Create Supabase project
# Go to https://supabase.com/dashboard → Create new project
# Copy the Project URL and anon key → paste in .env.local

# 5. Run database migrations
# Go to Supabase SQL Editor → paste contents of:
#   supabase/migrations/001_initial_schema.sql
#   supabase/migrations/002_rls_policies.sql
#   supabase/migrations/003_seed_data.sql

# 6. Run the app
npm run dev

# 7. Open http://localhost:3000
```

### Default Demo Credentials
- **Patient Login:** patient1@demo.com / Demo@123456
- **Doctor Login:** dr.sarah@demo.com / Demo@123456

## 📁 Project Structure

```
doctor-app/
├── src/
│   ├── app/
│   │   ├── page.tsx                 ← Landing page
│   │   ├── layout.tsx               ← Root layout + providers
│   │   ├── loading.tsx              ← Loading state
│   │   ├── error.tsx                ← Error boundary
│   │   ├── globals.css              ← Global styles
│   │   ├── providers.tsx            ← Theme + Supabase providers
│   │   ├── middleware.ts            ← Auth + role routing
│   │   ├── auth/                    ← Login, Signup, Forgot/Reset password
│   │   ├── doctors/                 ← Browse doctors + doctor detail
│   │   ├── specialties/             ← Specialty listing
│   │   ├── dashboard/               ← Patient dashboard
│   │   ├── doctor/                  ← Doctor dashboard
│   │   ├── admin/                   ← Admin dashboard
│   │   └── api/                     ← All API routes
│   ├── components/
│   │   ├── ui/                      ← 22 reusable UI components
│   │   ├── layout/                  ← Navbar, Sidebar, Dashboard Layout
│   │   ├── forms/                   ← Auth form
│   │   ├── dashboard/               ← Dashboard components
│   │   └── public/                  ← Public-facing components
│   └── lib/
│       ├── supabase/                ← Supabase client/server
│       ├── types.ts                 ← All TypeScript types
│       ├── validators.ts            ← Zod validation schemas
│       ├── utils.ts                 ← Helper functions
│       ├── constants.ts             ← App constants
│       └── api-helpers.ts           ← API response helpers
├── supabase/
│   └── migrations/                  ← Database schema + seed data
├── vercel.json                      ← Vercel deployment config
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
└── .gitignore
```

## 🎯 Features

| Feature | Status |
|---------|--------|
| Landing Page | ✅ |
| Login / Signup (Patient, Doctor, Admin) | ✅ |
| Browse Doctors with Specialties | ✅ |
| Doctor Detail + Availability View | ✅ |
| Interactive Date + Time Slot Picker | ✅ |
| 5-Minute Slot Hold (Flight Booking Style) | ✅ |
| Real-Time Slot Updates | ✅ |
| Patient Dashboard | ✅ |
| Doctor Dashboard (Queue + Consultation) | ✅ |
| Admin Dashboard | ✅ |
| Email Confirmation | ✅ |
| Dark Mode | ✅ |
| Responsive Design | ✅ |

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **Styling:** Tailwind CSS + Radix UI
- **State:** Zustand
- **Forms:** React Hook Form + Zod
- **Realtime:** Supabase Realtime
- **Deployment:** Vercel

## 💰 Cost

| Service | Cost |
|---------|------|
| Vercel | Free |
| Supabase | Free |
| **Total** | **$0** |

## 📄 License

MIT