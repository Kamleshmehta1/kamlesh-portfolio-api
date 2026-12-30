# Kamlesh Portfolio API (Node.js + Express + MongoDB)

Production REST API powering the dynamic portfolio at `https://kamleshmehta1.github.io/`.

## Stack

- Node.js (ES Modules) + Express 4
- MongoDB Atlas + Mongoose 8
- JWT + bcryptjs admin authentication
- Resend / Brevo HTTPS Email API (port 443 — works on Render free tier where SMTP ports are blocked)
- Helmet, CORS whitelist, and `express-rate-limit`

## Local Setup

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

## Endpoints

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/auth/me` (auth)
- `GET /api/portfolio`
- `PUT /api/portfolio` (auth)
- `GET/POST/PUT/DELETE /api/projects`
- `GET/POST/PUT/DELETE /api/experience`
- `GET/POST/PUT/DELETE /api/skills`
- `POST /api/messages` (public, saves to MongoDB + emails notification)
- `GET /api/messages`, `PATCH /api/messages/:id/read`, `DELETE /api/messages/:id` (auth)

## Deploy on Render (Free Blueprint)

1. Push this repo to GitHub.
2. Create a free MongoDB Atlas M0 cluster and grab your `MONGODB_URI`.
3. Create a free Resend (or Brevo) API key.
4. On Render, click **New → Blueprint** and select this repo (reads `render.yaml`).
5. Fill in `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NOTIFY_EMAIL`, and `RESEND_API_KEY`.
6. Once deployed, run `npm run seed` once from Render Shell (or locally pointing at Atlas URI).
7. Paste your live Render URL into the frontend's `Studio → Profile → Backend API URL` (or `public/data/portfolioData.json` → `profile.apiBaseUrl`).
