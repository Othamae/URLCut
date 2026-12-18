# URLCut

URLCut is a full-stack Next.js application (deployed on Vercel with Neon PostgreSQL) for shortening long URLs and generating QR codes.

## Features

- Shorten long URLs (up to 8,192 characters) stored in **Neon PostgreSQL** (`TEXT` column + `SHA-256` hash index).
- Fast `301` redirects at `/<key>` with a clean `404` page for unknown links.
- Instant PNG QR code generation directly on the server (auto-shortens URLs longer than 300 characters so QR codes stay crisp and scannable).
- Optional JSON/PNG REST endpoints: `POST /api/shorten` and `POST /api/qr`.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file based on `.env.example`:

```env
DATABASE_URL="postgresql://..."
URL="localhost:3000"
```

3. Run the development server:

```bash
npm run dev
```

The `url_corto` table is created automatically on first request (or you can run `sql/schema.sql` manually in the Neon SQL Editor).

## Deploying on Vercel + Neon (\$0/month)

1. Open your project in **Vercel → Storage → Create Database → Neon (Serverless Postgres)** and connect it to the project (this injects `DATABASE_URL` automatically).
2. In **Vercel → Settings → Environment Variables**, set `URL=urlcut.one` (you can remove the old `API` and `API_QR` variables).
3. In **Vercel → Settings → Domains**, add `urlcut.one` as the primary domain (and optionally redirect `www.urlcut.one` → `urlcut.one`).
4. Push to GitHub to trigger the deployment.
