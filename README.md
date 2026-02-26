# LearnForge

A simple learning platform where **instructors** create and publish courses and **students** browse and enroll in them.

## Tech stack

- **Backend:** NestJS, TypeORM, SQLite, JWT, Passport, class-validator, Throttler
- **Frontend:** Next.js 16, React 19, Tailwind CSS, TanStack Query, React Hook Form, Zod

## Prerequisites

- Node.js 20+
- npm

## Getting started

### 1. Install dependencies

From the project root:

```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Environment

- **Backend:** Create `backend/.env` (optional). Defaults:
  - `DB_PATH=db.sqlite`
  - `JWT_SECRET` — set this in production
- **Frontend:** Create `frontend/.env.local` (optional):
  - `NEXT_PUBLIC_API_URL=http://localhost:3000` (default)

### 3. Seed the database

```bash
cd backend && npm run seed && cd ..
```

This creates an instructor, two students, two published courses with lessons, and sample enrollments.

### 4. Run the app

From the **project root**:

```bash
npm run dev
```

This starts:

- **Backend** at [http://localhost:3000](http://localhost:3000)
- **Frontend** at [http://localhost:3001](http://localhost:3001)

Open the frontend URL and log in with a seed user (e.g. `instructor@example.com` / `password123`).

## Scripts

| Where      | Command        | Description                    |
|-----------|----------------|--------------------------------|
| Root      | `npm run dev`  | Start backend + frontend      |
| Backend   | `npm run start:dev` | Backend only (watch)   |
| Backend   | `npm run seed` | Seed database                 |
| Backend   | `npm test`     | Unit tests                    |
| Backend   | `npm run test:e2e` | E2E tests               |
| Frontend  | `npm run dev`  | Frontend only                 |

## Project structure

```
LearnForge/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── auth/     # Login, register, JWT
│   │   ├── users/
│   │   ├── courses/  # Courses & lessons
│   │   ├── enrollments/
│   │   └── common/
│   ├── test/         # E2E tests
│   └── src/seed.ts   # Seeding script
├── frontend/         # Next.js app
│   ├── app/          # Routes (login, instructor, student, user)
│   ├── components/
│   └── lib/          # API client, auth
└── package.json      # Root scripts (e.g. npm run dev)
```

## Roles

- **Instructor:** Create courses (draft), add lessons, publish. View “My courses” and “All courses” (with publish for own drafts).
- **Student:** Browse published courses, enroll, track progress.

Seed logins (after `npm run seed` in backend): use the emails and password from the seed script (e.g. `instructor@example.com`, `student1@example.com` with password `password123`).
