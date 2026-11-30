# StudyTrack – Student Study Planner

StudyTrack is a web application that helps students organize schoolwork and manage their time. Students create a private account, keep track of assignments and due dates, plan study sessions, and see their progress at a glance. It works on phones and computers.

- **Live application:** [studytrack-student-planner.vercel.app](https://studytrack-student-planner.vercel.app)
- **Repository:** [github.com/JaOnwude/studytrack-student-planner](https://github.com/JaOnwude/studytrack-student-planner)
- **Project board:** [StudyTrack board](https://github.com/users/JaOnwude/projects/1)
- **Specification:** [specs/specification.md](specs/specification.md) (detailed MVP spec: [specs/001-study-planner/spec.md](specs/001-study-planner/spec.md))

## The problem

Students juggle assignments from several classes, each with its own due date, and study time is easy to put off until the night before. StudyTrack keeps everything in one place, flags what is due today or overdue, and helps students plan when they will actually study.

## Features

- **Accounts:** sign up, log in and log out with email and password. Every page, API route and database query is limited to the signed-in student's own data.
- **Dashboard:** pending, overdue and completed counts, overall progress, the next five deadlines and the next study sessions.
- **Assignments (full CRUD):** add, view, edit, mark complete or pending, and delete assignments, with overdue items highlighted.
- **Study sessions (full CRUD):** plan a session (topic, date and time, length, notes), edit it, mark it completed or cancelled, delete it, and see total time studied. Times are shown in the student's own time zone.
- **Deadlines:** a dedicated view of upcoming and overdue work.
- **Responsive, accessible design:** sidebar navigation on desktop and a menu button on phones, a skip link, labelled form fields with linked error messages, live announcements for screen readers, and empty states on every list.
- **Metadata:** a title and description on every page, Open Graph and Twitter preview tags with a shared preview image, `robots.txt` and `sitemap.xml`.

## Technology

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) with React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, Inter font (bundled in `app/fonts`) |
| Database | Supabase PostgreSQL |
| ORM and migrations | Prisma 7 with the `@prisma/adapter-pg` driver adapter |
| Authentication | Auth.js v5 (`next-auth@5`), Credentials provider, bcrypt-hashed passwords, JWT session cookie |
| Validation | Zod 4 |
| Code quality | ESLint (`eslint.config.mjs`) and Prettier (`.prettierrc.json`) |
| Hosting | Vercel |

## Design system

- **Colors:** primary blue (`blue-800` `#1E40AF` for buttons and the active page, `blue-600` `#2563EB` for the logo and large numbers), slate grays for text and borders, green for completed, yellow and amber for pending or warnings, red for overdue and errors. Every text and background pair meets WCAG AAA contrast (7:1 for normal text).
- **Type:** Inter. Page titles `text-3xl` bold, section titles `text-xl` semibold, body `text-base`, labels and meta `text-sm`.
- **Components:** white `rounded-xl` cards with `shadow-sm`, rounded status badges, and consistent buttons and inputs, all shared from `components/ui/`.
- **Layouts:** work from 320px wide with no horizontal scrolling.

## Project structure

```
app/
  (auth)/login, (auth)/register   Sign-up and login pages, plus their Server Actions
  dashboard/, assignments/,        Signed-in pages; each layout wraps the page in AppShell
  study-sessions/, deadlines/
  api/                             JSON Route Handlers (see "API routes" below)
  layout.tsx                       Root layout and site-wide metadata
  robots.ts, sitemap.ts,           Generated robots.txt, sitemap.xml, favicon and
  icon.svg, opengraph-image.png    social preview image
components/
  ui/                              Shared building blocks: PageHeader, Card, StatCard,
                                   StatusBadge, EmptyState, LocalTime, button and input styles
  nav/                             AppShell, NavLinks, MobileMenu, UserMenu
  auth/                            AuthCard, FormField, SubmitButton, login and register forms
  assignments/, study-sessions/,   Feature components (client components that call the API)
  dashboard/
lib/
  dal.ts                           requireUser() and getCurrentUser(): the signed-in student
  prisma.ts                        The shared Prisma client
  assignments.ts, study-sessions.ts  Server-only data access, always scoped to one student
  api-client.ts                    Browser helper for calling the API routes
  validation.ts                    Zod schemas for every form and request body
prisma/                            schema.prisma and migrations
scripts/seed-demo.mjs              Creates or resets the demo account
```

**Data flow:** a page (Server Component) loads the student's first data with `requireUser()` inside `<Suspense>`, then passes it to a Client Component such as `AssignmentManager`. Every change after that goes from the browser to a Route Handler (`/api/assignments`, `/api/study-sessions`), which checks the session, validates the body with Zod and reads or writes the database through Prisma.

## Data model

- **User:** id, name, email (unique), passwordHash, timestamps
- **Assignment:** id, userId, title, description, dueDate (a calendar day stored at UTC midnight), status `PENDING | COMPLETED`, timestamps
- **StudySession:** id, userId, topic, scheduledAt (a moment in time), durationMinutes (5-600), notes, status `PLANNED | COMPLETED | CANCELLED`, timestamps

A user has many assignments and many study sessions; deleting a user deletes them too. Row-level security is enabled on every table so Supabase's public Data API cannot read them; the app connects through Prisma only.

## API routes

Every route except `/api/hello` needs a signed-in student and returns `401 { error }` otherwise. A student only ever sees their own records: another student's id returns `404`. Request bodies are validated, and invalid input returns `400 { error, fieldErrors }`.

| Method and path | Body | Returns |
|---|---|---|
| `GET /api/hello` | | `{ message }` (health check) |
| `GET /api/assignments` | | `{ assignments: [...] }`, soonest due first |
| `POST /api/assignments` | `{ title, description?, dueDate: "YYYY-MM-DD" }` | `201 { assignment }` |
| `PATCH /api/assignments/:id` | any of `{ title, description, dueDate, status }` | `{ assignment }` |
| `DELETE /api/assignments/:id` | | `204` |
| `GET /api/study-sessions` | | `{ studySessions: [...] }`, earliest first |
| `POST /api/study-sessions` | `{ topic, scheduledAt (ISO date-time), durationMinutes (5-600), notes? }` | `201 { studySession }` |
| `PATCH /api/study-sessions/:id` | any of `{ topic, scheduledAt, durationMinutes, notes, status }` | `{ studySession }` |
| `DELETE /api/study-sessions/:id` | | `204` |

Sign-up, login and logout use Server Actions in `app/(auth)/actions.ts`, and Auth.js serves its own routes under `/api/auth/*`.

## Getting started

### Prerequisites

- Node.js 20.9 or newer, and npm
- A Supabase project (free tier is fine)

### Run it locally

1. Clone and install:
   ```bash
   git clone https://github.com/JaOnwude/studytrack-student-planner.git
   cd studytrack-student-planner
   npm install
   ```
   `npm install` also generates the Prisma client into `generated/`.
2. Copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL`: Supabase **transaction pooler** connection string (port 6543, ends with `?pgbouncer=true`)
   - `DIRECT_URL`: Supabase **session pooler** connection string (port 5432), used for migrations
   - `AUTH_SECRET`: a random secret, for example from `npx auth secret` or `openssl rand -base64 32`

   Never commit `.env` or share its values in chat.
3. Create the tables: `npm run db:migrate`
4. Optional: create the demo account with sample data: `npm run db:seed-demo` (it asks for an email, a name and a password, typed hidden).
5. Start the app: `npm run dev`, then open [http://localhost:3000](http://localhost:3000) and register.

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Generates the Prisma client and builds for production |
| `npm run start` | Runs the production build |
| `npm run lint` | ESLint |
| `npm run format` / `npm run format:check` | Formats the code with Prettier / checks it |
| `npm run db:migrate` | Creates and applies a migration after a schema change |
| `npm run db:deploy` | Applies existing migrations (production) |
| `npm run db:studio` | Opens Prisma Studio |
| `npm run db:seed-demo` | Creates or resets the demo account and its sample data |

### Deploy to Vercel

1. In Vercel, **Add New → Project** and import this GitHub repository. Keep the Next.js preset and the default build command (`npm run build`, which runs `prisma generate` first).
2. Under **Environment Variables**, add `DATABASE_URL`, `DIRECT_URL` and `AUTH_SECRET` for Production and Preview. Use a different `AUTH_SECRET` from your local one.
3. Click **Deploy**. Every push to `main` redeploys production, and every pull request gets its own preview URL.
4. When the schema changes, run `npm run db:deploy` against the production database before (or right after) merging.

## Team members

- **Onwude James Uchenna** (team leader W03-W04): Supabase database and Prisma, authentication, homepage and dashboard, study sessions, deployment, metadata and shared UI components
- **Precious Ayomide Fabiyi** (team leader W05): assignment management, deadline tracking
- **Nsikak Christopher Eyo** (team leader W06): project specification and constitution, responsive navigation and app layout, testing and quality assurance

## Team workflow

- One feature branch per issue (`feature/<short-name>`), opened as a pull request into `main` with `Closes #<issue>`.
- Every pull request is reviewed by a teammate before it is merged, using `[blocker]`, `[suggestion]`, `[nit]` and `[question]` comments.
- Work is tracked on the GitHub Project board.
- Run `npm run lint`, `npm run format` and `npm run build` before opening a pull request.

## Known issues and opportunities

- **No automated test suite yet.** Features were tested by hand on desktop and mobile, plus Lighthouse and contrast checks. Unit tests for `lib/*-utils.ts` and end-to-end tests with Playwright are the next step.
- **No password reset or email verification.** Adding an email provider would allow both.
- **The demo account is shared.** Anyone using it can change its data; `npm run db:seed-demo` resets it.
- **Deadlines and study sessions are separate.** Linking a study session to an assignment would let students plan time for a specific deadline.
- **No reminders.** Email or push reminders before a deadline or a planned session would make the app more useful.
- **Dependency advisories.** `npm audit` reports 3 high-severity advisories in `effect`, a dependency of the Prisma CLI used only at build time. The only fix today is downgrading to Prisma 6, so we're waiting for a Prisma 7 update.
- **Free-tier hosting.** The first request after a quiet period can be slower while the database wakes up.
