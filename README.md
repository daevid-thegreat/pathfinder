# Pathfinder by DBG

A multi-tenant university programme discovery platform. Prospective students answer a 12-question quiz and receive personalised programme recommendations. Universities get a lead management dashboard. DBG manages all tenants via a super admin panel.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Local setup](#local-setup)
- [Database setup](#database-setup)
- [Seed data](#seed-data)
- [Running the app](#running-the-app)
- [How the quiz works](#how-the-quiz-works)
- [User roles](#user-roles)
- [API reference](#api-reference)
- [Deployment](#deployment)
- [Environment variables](#environment-variables)

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Auth | NextAuth v4 (Credentials provider) |
| Database | Supabase (Postgres) |
| File storage | Vercel Blob |
| Validation | Zod |
| Styling | CSS variables, DM Sans + DM Serif Display |

---

## Project structure

```
pathfinder/
├── src/
│   ├── app/
│   │   ├── (student)/[subdomain]/   # Per-tenant student quiz pages
│   │   ├── admin/                   # Admin dashboard (protected)
│   │   │   ├── login/               # Login page
│   │   │   └── page.tsx             # Leads table
│   │   └── api/
│   │       ├── quiz/submit/         # POST — submit quiz answers
│   │       ├── admin/leads/         # GET / PUT leads
│   │       └── admin/leads/export/  # GET CSV export
│   ├── components/
│   │   ├── student/                 # LandingStep, LeadForm, QuizStep, ResultsStep
│   │   └── admin/                   # AdminSidebar, LeadsTable
│   ├── lib/
│   │   ├── auth.ts                  # NextAuth config
│   │   ├── guard.ts                 # Role-based API protection
│   │   ├── scoring.ts               # Cluster scoring algorithm
│   │   ├── supabase.ts              # Supabase clients (public + admin)
│   │   └── validation.ts            # Zod schemas
│   ├── styles/
│   │   └── globals.css              # Design tokens + global styles
│   ├── types/
│   │   └── index.ts                 # All shared TypeScript types
│   └── proxy.ts                # Subdomain → route rewriting
├── .env.example
├── next.config.js
├── package.json
└── tsconfig.json
```

---

## Local setup

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- A [Supabase](https://supabase.com) account (free tier works)

### Install

```bash
unzip pathfinder-dbg.zip
cd pathfinder
npm install
```

### Environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the values:

```env
# Auth
NEXTAUTH_SECRET=any-long-random-string
NEXTAUTH_URL=http://localhost:3000

# Supabase — from your project's Settings → API page
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Vercel Blob — skip for local dev, required for logo uploads in production
BLOB_READ_WRITE_TOKEN=skip-for-now

# App
NEXT_PUBLIC_APP_DOMAIN=localhost:3000
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

> **Tip:** Generate a secure `NEXTAUTH_SECRET` with `openssl rand -base64 32`

---

## Database setup

Go to your Supabase project → **SQL Editor** and run the following migration in one go.

```sql
-- Tenants
create table tenants (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  subdomain        text unique not null,
  admin_email      text not null,
  logo_blob_id     text,
  logo_url         text,
  primary_colour   text default '#1A1A18',
  retention_days   int default 365,
  active           boolean default true,
  created_at       timestamptz default now()
);

-- Questions
create table questions (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid references tenants(id) on delete cascade,
  "order"          int not null,
  text             text not null,
  primary_cluster  text not null,
  opposite_cluster text
);

-- Programmes
create table programmes (
  id                uuid primary key default gen_random_uuid(),
  tenant_id         uuid references tenants(id) on delete cascade,
  name              text not null,
  primary_cluster   text not null,
  url               text default '#',
  short_description text default '',
  priority          int default 0,
  brochure_url      text
);

-- Leads
create table leads (
  id                       uuid primary key default gen_random_uuid(),
  tenant_id                uuid references tenants(id) on delete cascade,
  name                     text,
  email                    text,
  phone_raw                text,
  phone_normalized         text,
  education_level          text,
  track                    text,
  previous_degree          text,
  job_role                 text,
  scores_json              jsonb,
  recommendations_json     jsonb,
  actions_json             jsonb,
  status                   text default 'New',
  utm_json                 jsonb default '{}',
  consent_granted          boolean,
  consent_policy_version   text,
  consent_timestamp        timestamptz,
  internal_note            text,
  created_at               timestamptz default now(),
  deleted_at               timestamptz
);

-- Lead answers
create table lead_answers (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid references leads(id) on delete cascade,
  question_id  uuid references questions(id),
  option_key   text,
  option_label text
);

-- Admin users
create table admin_users (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid references tenants(id),
  email       text unique not null,
  role        text default 'admin',
  created_at  timestamptz default now()
);
```

---

## Seed data

Run this in the Supabase SQL Editor to get a working tenant with 12 questions and 6 programmes.

```sql
-- Tenant
insert into tenants (id, name, subdomain, admin_email, primary_colour)
values (
  '00000000-0000-0000-0000-000000000001',
  'University of Lagos', 'unilag', 'admin@unilag.edu.ng', '#1A1A18'
);

-- 12 Questions
insert into questions (tenant_id, "order", text, primary_cluster, opposite_cluster) values
('00000000-0000-0000-0000-000000000001', 1,  'I enjoy solving complex problems that require logical analysis.', 'Analytical', 'Social'),
('00000000-0000-0000-0000-000000000001', 2,  'I prefer working in teams and helping others reach their goals.', 'Social', 'Analytical'),
('00000000-0000-0000-0000-000000000001', 3,  'I enjoy creative tasks like designing, writing, or making things.', 'Creative', 'Enterprising'),
('00000000-0000-0000-0000-000000000001', 4,  'I like leading initiatives and convincing others of my ideas.', 'Enterprising', 'Social'),
('00000000-0000-0000-0000-000000000001', 5,  'I am drawn to subjects involving numbers, data, or research.', 'Analytical', 'Creative'),
('00000000-0000-0000-0000-000000000001', 6,  'I care deeply about social causes and community impact.', 'Social', 'Enterprising'),
('00000000-0000-0000-0000-000000000001', 7,  'I enjoy experimenting with unconventional, novel approaches.', 'Creative', 'Analytical'),
('00000000-0000-0000-0000-000000000001', 8,  'I am motivated by building businesses or projects from scratch.', 'Enterprising', 'Social'),
('00000000-0000-0000-0000-000000000001', 9,  'I prefer structured environments with clear processes and rules.', 'Analytical', 'Creative'),
('00000000-0000-0000-0000-000000000001', 10, 'I find it easy to understand how people feel and what they need.', 'Social', 'Analytical'),
('00000000-0000-0000-0000-000000000001', 11, 'I enjoy technical challenges involving systems or engineering.', 'Analytical', 'Social'),
('00000000-0000-0000-0000-000000000001', 12, 'I often think about the big picture and long-term strategy.', 'Enterprising', 'Creative');

-- 6 Programmes
insert into programmes (tenant_id, name, primary_cluster, url, short_description, priority) values
('00000000-0000-0000-0000-000000000001', 'Computer Science',        'Analytical',   '#', 'BSc · 4 years', 1),
('00000000-0000-0000-0000-000000000001', 'Data Science & Analytics','Analytical',   '#', 'BSc · 3 years', 2),
('00000000-0000-0000-0000-000000000001', 'Fine & Applied Arts',     'Creative',     '#', 'BA · 4 years',  1),
('00000000-0000-0000-0000-000000000001', 'Mass Communication',      'Creative',     '#', 'BSc · 4 years', 2),
('00000000-0000-0000-0000-000000000001', 'Business Administration', 'Enterprising', '#', 'BSc · 4 years', 1),
('00000000-0000-0000-0000-000000000001', 'Social Work',             'Social',       '#', 'BSc · 3 years', 1);
```

Then create an admin user. In Supabase go to **Authentication → Users → Add user** and enter:

- **Email:** `admin@unilag.edu.ng`
- **Password:** anything you like (e.g. `admin1234`)

Then link them in SQL:

```sql
insert into admin_users (tenant_id, email, role)
values ('00000000-0000-0000-0000-000000000001', 'admin@unilag.edu.ng', 'admin');
```

---

## Running the app

```bash
npm run dev
```

| Role | URL |
|---|---|
| Student quiz | `http://localhost:3000/unilag` |
| Admin login | `http://localhost:3000/admin/login` |

The proxy rewrites `/{subdomain}` to the correct tenant page. In production, subdomains like `unilag.pathfinder.dbg` are rewritten automatically.

---

## How the quiz works

Each of the 12 questions maps to a **primary cluster** and optionally an **opposite cluster**. There are 4 clusters: Analytical, Creative, Social, and Enterprising.

Each answer option contributes deltas to the cluster scores:

| Option | Primary | Opposite |
|---|---|---|
| Strongly agree | +3 | −1 |
| Agree | +1 | 0 |
| Disagree | −1 | 0 |
| Strongly disagree | −3 | +1 |

After all 12 answers, raw cluster totals are **normalised to 0–100** using:

```
normalised = (raw + 36) / 72 × 100
```

The top-scoring cluster determines the primary programme recommendation. The next two clusters fill the alternatives. Confidence is calculated as:

```
confidence = ((top_score - second_score) / top_score) × 100
```

Quiz progress is auto-saved to `localStorage` so students can reload mid-quiz and resume.

---

## User roles

| Role | Access |
|---|---|
| `admin` | Their own tenant's leads, filters, exports, status updates |
| `super_admin` | All tenants, aggregated stats, tenant creation (no PII) |

Role and `tenant_id` are attached to the NextAuth JWT on login. Every admin API route verifies both before responding.

---

## API reference

### Public

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/quiz/submit` | Submit quiz answers, returns recommendations |

### Admin (requires session, role: `admin`)

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/leads` | Paginated lead list with filters |
| `PUT` | `/api/admin/leads` | Update lead status and/or notes |
| `GET` | `/api/admin/leads/export` | Download filtered leads as CSV |

#### `POST /api/quiz/submit`

```json
{
  "tenant_id": "uuid",
  "name": "Amara Okonkwo",
  "email": "amara@email.com",
  "phone_raw": "+234 802 000 0000",
  "education_level": "UG",
  "track": "Sciences",
  "consent_granted": true,
  "consent_policy_version": "1.0",
  "answers": [
    { "question_id": "uuid", "option_key": "strongly_agree" }
  ],
  "utm": { "utm_source": "instagram" },
  "client_meta": {}
}
```

Response:
```json
{
  "lead_id": "uuid",
  "recommendations": [
    { "programme_id": "uuid", "name": "Computer Science", "cluster": "Analytical", "score": 82 }
  ],
  "confidence": 78
}
```

---

## Deployment

### Vercel (recommended)

1. Push the repo to GitHub
2. Import into [vercel.com](https://vercel.com)
3. Add all environment variables from `.env.example`
4. Set your custom domain — wildcard subdomains (`*.pathfinder.yourdomain.com`) need a wildcard DNS record pointing to Vercel

### Self-hosted (Nginx)

```nginx
server {
  listen 443 ssl;
  server_name *.pathfinder.yourdomain.com;

  ssl_certificate     /etc/ssl/certs/your-cert.pem;
  ssl_certificate_key /etc/ssl/private/your-key.pem;

  location / {
    proxy_pass http://localhost:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Build and start the app:
```bash
npm run build
npm start
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXTAUTH_SECRET` | Yes | Random secret for signing JWTs |
| `NEXTAUTH_URL` | Yes | Full URL of the app (e.g. `https://pathfinder.dbg`) |
| `SUPABASE_URL` | Yes | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server only) |
| `BLOB_READ_WRITE_TOKEN` | Production | Vercel Blob token for logo uploads |
| `NEXT_PUBLIC_APP_DOMAIN` | Yes | Base domain (e.g. `pathfinder.dbg`) |
| `NEXT_PUBLIC_BASE_URL` | Yes | Full base URL including protocol |

---

## Built by

**DBG — Designed By Gusto**
