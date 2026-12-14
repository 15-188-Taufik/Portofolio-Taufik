# Portfolio Application – Manual & Quickstart

## Overview
This repository is a **Next.js 16** portfolio site built with **React**, **TypeScript**, **Tailwind CSS**, **Three.js**, **Neon Object Storage** (`files-sdk`), **NextAuth**, and **Prisma**. It includes:
- A hero section with an interactive galaxy background (mouse & mobile swipe).
- Public project showcase on the home page (`/#projects`) and project detail pages (`/projects/[id]`).
- Admin dashboard (`/admin/dashboard`, `/admin/dashboard/create`, `/admin/dashboard/edit/[id]`) for managing projects, CV, hero subtitle, skills, About Me text, and photo.
- Private Neon Object Storage bucket (`uploads`, declared in `neon.ts`) served cleanly via `/api/files/[...key]`.
- Authentication via **NextAuth** (Credentials provider + server-verified reCAPTCHA).

---
## 1. Prerequisites
| Tool | Version |
|------|---------|
| **Node.js** | >= 22 |
| **npm** | latest |
| **Neon CLI** | latest (`npm install -g neon@latest`) |
| **Neon Project** | Postgres + Object Storage |

Create/update `.env` in `portofolio-taufik/` (run `neon deploy` or `neon env pull` to populate Neon Postgres & Object Storage variables automatically):
```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
DATABASE_URL_UNPOOLED="..."
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_ENDPOINT_URL_S3="..."
AWS_REGION="..."
NEXTAUTH_SECRET="<random-32-byte-string>"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_RECAPTCHA_SITE_KEY="<recaptcha-site-key>"
RECAPTCHA_SECRET_KEY="<recaptcha-secret-key>"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="<strong-admin-password>"
```

---
## 2. Install, Deploy Neon Services, Seed & Run
```bash
npm ci
neon deploy
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev   # -> http://localhost:3000
```
`prisma/seed.ts` reads `ADMIN_USERNAME` (defaults to `admin`) and `ADMIN_PASSWORD` (required) from environment variables.

---
## 3. Admin Login
1. Open `http://localhost:3000/portal-thn`.
2. Enter your credentials and complete the reCAPTCHA challenge.
3. On success, you are redirected to `/admin/dashboard`.

---
## 4. Managing Projects
### Create
1. Click **"+ Tambah Proyek Baru"** (`/admin/dashboard/create`).
2. Fill in title, description, features, tech stack, demo/GitHub URLs, and upload images (JPEG, PNG, GIF, or WEBP up to 10 MB each).
3. Uploaded files are stored in the Neon Object Storage `uploads` bucket and referenced as `/api/files/media/...`.

### Edit / Delete
- On `/admin/dashboard`, each card provides **Edit** (`/admin/dashboard/edit/[id]`) and **Hapus** buttons.
- Deleting a project or removing images performs best-effort cleanup of the associated Neon Object Storage objects.

---
## 5. Updating CV, Photo, Hero Subtitle & About Me
Settings stored in the `Setting` table are managed directly from the **Pengaturan Web** section at the bottom of `/admin/dashboard`:
- `cvUrl` — Uploaded PDF CV (up to 10 MB, stored in Neon Object Storage) or default `/documents/TaufikHidayatNstResume.pdf`.
- `aboutImageUrl` — Uploaded About Me image (stored in Neon Object Storage) or default `/images/saya.jpg`.
- `aboutText` — About Me biography text.
- `heroSubtitle` — Subtitle displayed under the Hero headline.

Homepage project filter badges (**Skills**) are automatically derived from the Tech Stacks of all projects in the database.

Replacing `cvUrl` or `aboutImageUrl` automatically cleans up the previous `/api/files/...` asset from Neon Object Storage.

---
## 6. Verification Commands
```bash
npx tsc --noEmit
npm run lint
npm run build
```

---
## 7. Project Structure
```
portofolio-taufik/
├─ .env                     # Local secrets (gitignored)
├─ neon.ts                  # Neon config declaring private bucket `uploads`
├─ next.config.ts           # Next.js config (React Compiler, security headers)
├─ tailwind.config.ts
├─ package.json
├─ prisma/
│   ├─ schema.prisma
│   └─ seed.ts
├─ public/
│   ├─ images/              # Default profile image
│   └─ documents/           # Default CV PDFs
└─ src/
    ├─ app/
    │   ├─ icon.png         # App Router favicon
    │   ├─ layout.tsx
    │   ├─ page.tsx         # Home (hero, about, projects)
    │   ├─ robots.ts
    │   ├─ sitemap.ts
    │   ├─ portal-thn/      # Admin login page
    │   ├─ projects/[id]/   # Public project detail page
    │   ├─ admin/           # Protected admin layout & dashboard
    │   └─ api/             # auth, settings, upload, files/[...key], projects CRUD
    ├─ components/          # UI components
    ├─ lib/                 # auth, prisma, object-storage, validation helpers
    ├─ types/               # Shared TypeScript interfaces
    └─ proxy.ts             # Next.js 16 proxy protecting /admin/*
```
