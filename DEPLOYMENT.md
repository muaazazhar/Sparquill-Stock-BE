# Sparquill Stock API — Railway + Vercel deployment

## Architecture

| Piece | Platform |
| --- | --- |
| Backend API | Railway |
| PostgreSQL | Railway Postgres (or Neon) |
| Frontend | Vercel |

Migrations run automatically:

1. **On every start** via `npm run start:prod` (recommended on Railway)
2. **During build** only if you set `RUN_MIGRATE_ON_BUILD=true` and `DATABASE_URL` is available

> Railway builds usually cannot reach Postgres, so do not rely on build-time migrations.

## 1. Railway (backend)

1. Create a new Railway project and add a **PostgreSQL** plugin.
2. Deploy this repo (`Sparquill-Stock-BE`) as a service.
3. Railway will use `railway.toml` / `railway.json`:
   - Build: `npm install && npm run build`
   - Start: `npm run start:prod` (migrations + API)
   - Health check: `GET /health`
4. Set environment variables on the API service:

```env
NODE_ENV=production
APP_NAME=Sparquill Stock
APP_URL=https://YOUR-API.up.railway.app
FRONTEND_URL=https://YOUR-APP.vercel.app
CORS_ORIGINS=https://YOUR-APP.vercel.app

# Linked Railway Postgres usually provides DATABASE_URL automatically.
# If not, set it manually from the Postgres service.
DATABASE_URL=${{Postgres.DATABASE_URL}}

JWT_SECRET=use-a-long-random-secret-at-least-32-chars
JWT_EXPIRES_IN=1d

EMAIL_FROM=Sparquill Stock <onboarding@resend.dev>
RESEND_API_KEY=re_xxxxxxxx

ADMIN_NAME=Sparquill Stock Admin
ADMIN_EMAIL=admin@stock.sparquill.com
ADMIN_PASSWORD=change-me-strong-password
ADMIN_ROLE=superadmin
```

After first deploy, seed the admin (one-time):

```bash
railway run npm run seed
```

Or from a machine with `DATABASE_URL` set:

```bash
DATABASE_URL="postgresql://..." npm run seed
```

## 2. Vercel (frontend)

1. Import `Sparquill-Stock-FE` in Vercel.
2. Framework: Create React App.
3. Build command: `npm run build`
4. Output directory: `build`
5. Environment variables:

```env
REACT_APP_API_URL=https://YOUR-API.up.railway.app
REACT_APP_CLOUDINARY_URL=
REACT_APP_CLOUDINARY_PRESET_KEY=
REACT_APP_CLOUDINARY_CLOUD_NAME=
```

6. Redeploy after setting `REACT_APP_API_URL` (CRA bakes env at build time).

## 3. Checklist

- [ ] `/health` returns `{ status: "ok" }` on Railway
- [ ] Frontend login hits the Railway API (no CORS errors)
- [ ] Seeded admin can sign in
- [ ] Forgot-password email sends via Resend
- [ ] Create-user welcome email sends to personal email

## Local production smoke test

```bash
npm ci
npm run build
npm run start:prod
```

Force migrations during a local build:

```bash
RUN_MIGRATE_ON_BUILD=true npm run build
```
