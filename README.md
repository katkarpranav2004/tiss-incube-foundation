# TISS Incube Foundation — website & admin platform

**Live site:** [www.tissincubefoundation.com](https://www.tissincubefoundation.com)

**Built with:** React · Node.js · Express · PostgreSQL · Prisma · Tailwind CSS, written end to end in TypeScript

The official website of **TISS Incube Foundation (TIF)**, a Section 8 not-for-profit and a joint initiative of the
Tata Institute of Social Sciences and BMCWS that incubates and mentors social entrepreneurs. It is a full-stack
TypeScript application: a public website for founders, students, partners and funders, plus an admin panel that
lets TIF staff publish content and issue verifiable course certificates without touching code.

Built and maintained by [katkarpranav2004](https://github.com/katkarpranav2004).

---

## Highlights

- **Certificate verification.** Learners enter their CAIE or enrollment number and see their own certificate,
  rendered in the official bilingual (Hindi/English) template. Admins issue certificates from the panel.
- **Course pages driven by data.** Each programme (AI-Driven Entrepreneurship & Innovation, CSR & ESG) is one
  typed data object; a single detail template renders its curriculum, learning journey, mentors, certificate
  preview and FAQs. Fees stay out of the first view by design.
- **Knowledge Center.** Admins write and publish stories in Markdown; they appear on the site immediately.
- **Contact form with email delivery.** Enquiries are saved to the admin inbox and forwarded by email (Brevo).
- **Company details.** Registration facts, a view-only Certificate of Incorporation viewer (no download link,
  save/print shortcuts blocked) and the founding directors, under a live leaf-and-dial hero that counts the
  time since incorporation.
- **Motion with restraint.** Framer Motion animations throughout (an interactive India map, an animated course
  journey, a constellation of partners), all respecting `prefers-reduced-motion`.
- **Admin panel.** Manage courses, events, incubatees, board members, mentors, FAQs, annual reports,
  certificates, Knowledge Center stories and enquiries, with file uploads to Supabase Storage.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router 7, TanStack Query |
| Backend | Node.js, Express, TypeScript, Zod validation, JWT auth (access + refresh), bcrypt |
| Data | PostgreSQL on Supabase, Prisma ORM with committed migrations |
| Storage & email | Supabase Storage (public bucket), Brevo transactional email |
| Hosting | Vercel (frontend), Render (API), Cloudflare DNS |

## Architecture

```
Browser ──► Vercel (React SPA) ──► Render (Express API) ──► Supabase Postgres (via Prisma)
                                          │
                                          ├──► Supabase Storage (uploads, reports)
                                          └──► Brevo (contact-form email)
```

- `client/` — the React app: public pages, admin panel, and typed content in `src/data/`.
- `server/` — the Express API: one router per resource in `src/routes/`, auth middleware, mailer.
- `prisma/` — schema, migrations and the seed script.

## Security

- The API sets security headers with Helmet and rate-limits all routes, with a stricter limit on admin login and
  on certificate lookups.
- Admin routes require a short-lived JWT; refresh tokens are httpOnly, secure cookies in production.
- Input is validated with Zod on the server.
- The Supabase Data API is locked out of every table (row-level security on, `anon`/`authenticated` rights
  revoked); only the server, through Prisma, reads the database. See [DEPLOY.md](DEPLOY.md).
- No secrets live in the repository: everything sensitive is an environment variable on the host
  (see [`.env.example`](.env.example)).

## Running locally

Requirements: Node.js 20+ and a Postgres database (a free Supabase project works).

```bash
# 1. Install
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..

# 2. Configure: copy the templates and fill in your own values
cp .env.example .env
cp client/.env.example client/.env

# 3. Create the schema and an admin account (needs ADMIN_EMAIL / ADMIN_PASSWORD in .env)
npx prisma migrate deploy
cd server && npm run seed && cd ..

# 4. Run the API (port 5000) and the site (port 5173) in two terminals
cd server && npm run dev
cd client && npm run dev
```

Deployment to Vercel, Render and Supabase is documented step by step in [DEPLOY.md](DEPLOY.md).

---

Content, photographs, brochures and documents belong to TISS Incube Foundation.
