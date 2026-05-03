# CA Mentor Frontend

Next.js frontend for CA Mentor, prepared for deployment on Vercel.

## Getting Started

Install dependencies and start the local app:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Variables:

- `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`

For production on Vercel, set:

- `NEXT_PUBLIC_APP_URL=https://your-frontend.vercel.app`
- `NEXT_PUBLIC_API_BASE_URL=https://your-backend.onrender.com`

The app normalizes the backend URL automatically, so `NEXT_PUBLIC_API_BASE_URL` works whether you include `/api` or not.

## Vercel Deployment

Recommended Vercel settings:

- Root directory: `frontend`
- Framework preset: `Next.js`
- Install command: `npm ci`
- Build command: `npm run build`

Before deploying, run:

```bash
npm run lint
npm run build
```

After deployment, add the final Vercel URL to the backend `ALLOWED_ORIGINS` setting on Render.
