# Portfolio — Taufik Hidayat NST

Personal portfolio web application built with **Next.js 16** (App Router), **React 19**, **TypeScript**, **Tailwind CSS**, **Three.js**, **Prisma** (Neon PostgreSQL), **NextAuth**, and **Neon Object Storage** (`files-sdk`).

## Features

- Interactive 3D Three.js galaxy hero background with reduced-motion and off-screen pausing support
- Dynamic project showcase with skill filtering and dedicated project detail pages (`/projects/[id]`)
- Admin dashboard (`/admin/dashboard`) protected by NextAuth JWT + server-side layout guard and Google reCAPTCHA v2
- Authenticated file upload API (`/api/upload`) storing JPEG, PNG, GIF, WEBP, and PDF assets in the private Neon Object Storage `uploads` bucket and serving them via `/api/files/[...key]`

## Getting Started

1. Install dependencies:

```bash
npm ci
```

2. Link your Neon project and deploy Postgres + Object Storage (`uploads` bucket):

```bash
neon init -y --project-id <project-id> --branch production --services postgres,object-storage
neon deploy
```

3. Ensure `.env` includes the pulled Neon variables plus auth & reCAPTCHA secrets:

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

4. Push schema and seed the admin account:

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

5. Start the development server:

```bash
npm run dev
```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Generate Prisma client and build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type check

For detailed operational instructions, see [MANUAL.md](./MANUAL.md).
