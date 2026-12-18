# Sparquill Stock API

NestJS backend for the Sparquill Stock inventory operations platform.

## Scripts

- `npm run start:dev` — development server
- `npm run build` — production build (migrations auto-run on Railway)
- `npm run start:prod` — apply migrations, then start compiled API
- `npm run migration:run` — apply migrations (dev / ts-node)
- `npm run migration:run:prod` — apply migrations from `dist/`
- `npm run seed` — seed roles, admin, and demo data
- `npm run lint` — ESLint fix

## Access requests

Public signup interest is stored via:

- `POST /access-requests` (no auth) — name, email, organization
- `GET /access-requests` — Super Admin / Admin list
- `GET /access-requests/count` — pending/total counts
- `PATCH /access-requests/:id` — update status (`Pending` | `Reviewed` | `Fulfilled` | `Rejected`)

## Docs

- Deployment (Railway + Vercel): [DEPLOYMENT.md](./DEPLOYMENT.md)
- Swagger (non-production by default): `/api/docs`
- Health: `/health`
