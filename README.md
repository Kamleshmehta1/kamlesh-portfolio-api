# Kamlesh Portfolio API

TypeScript + Node.js + Express + MongoDB Atlas backend powering `https://kamleshmehta1.github.io/`.

## Stack

- TypeScript 5 (strict mode) + Node.js ES Modules
- Express 4 + Mongoose 9
- JWT + bcryptjs admin authentication
- Resend / Brevo HTTPS Email API (port 443, Render free tier compatible)
- Helmet, CORS whitelist, and rate limiting
- Automatic idempotent seeding on first startup

## Scripts

```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
npm start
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
- `POST /api/messages` (public, stores in MongoDB + sends email)
- `GET /api/messages`, `PATCH /api/messages/:id/read`, `DELETE /api/messages/:id` (auth)
