# AI_THUC_CHIEN_2026 — Team Intro Website & Admin CMS

Website giới thiệu đội ngũ 4 thành viên (`PM`, `BA`, `FE`, `BE`) kèm **Admin CMS (`/admin`)**, **Backend CRUD API + SQLite (`node:sqlite`)**, **Shared Zod Contract (`@team-web/contract`)**, và **Playwright E2E Gate**.

## Kiến trúc Monorepo

- `packages/contract` (`@team-web/contract`): Shared Zod schemas & 4 seeded members (`SEED_MEMBERS`, contact email `xuansinh4567@gmail.com`).
- `apps/api` (`@team-web/api`): Node 24 LTS HTTP REST API + `node:sqlite` + auto-seeding + optional `ADMIN_PASSCODE` (`x-admin-key`).
- `apps/web` (`@team-web/web`): Next.js 15 App Router + React 19 + Tailwind CSS v4 (`/`, `/members/[id]`, `/admin`).
- `e2e/`: Playwright E2E happy-path suite + `e2e/E2E-REPORT.md`.

## Chạy local

```bash
npm install
npm run build
npm run seed
```

Mở 2 terminal:

```bash
# Terminal 1: Backend API (http://localhost:4000)
npm --workspace=@team-web/api run start

# Terminal 2: Frontend Web (http://localhost:3000)
npm --workspace=@team-web/web run start
```

## Kiểm thử & Chất lượng

```bash
npm run typecheck
npm test
npm run test:e2e
```

## Chạy bằng Docker Compose

```bash
docker compose up --build
```

- Web UI: `http://localhost:3000`
- API Health: `http://localhost:4000/api/health`
