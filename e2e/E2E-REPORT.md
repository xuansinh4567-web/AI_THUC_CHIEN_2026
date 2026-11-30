# E2E Happy-Path Test Report

**Date:** 2026-11-30  
**App:** AI Thực Chiến Team Website + Admin CMS @ `http://127.0.0.1:3000` (API `http://127.0.0.1:4000`)  
**Environment:** Local Node 24 LTS + Next.js production servers (fallback: `docker` CLI is not installed on this Windows host; `Dockerfile`s and `docker-compose.yml` are committed and ready for containerized environments)  
**Launch command:** `E2E_RUN_ID=20261130-142100 npm run test:e2e` (Playwright `webServer` launches `node apps/api/dist/server.js` + `npm --workspace=@team-web/web run start`)  
**Tool:** Playwright 1.65.1 (Google Chrome local channel)  
**Run artifacts:** `e2e/screenshots/20261130-142100/`  
**Scope:** Happy path only — edge cases intentionally excluded

## Summary

| Flow | Result | Steps | Screenshots |
|---|---|---|---|
| Home Hero, Team Grid, Role Filter & Mobile 375px | ✅ PASS | 3 | 3 |
| Member Detail Page (`/members/:id`), Reload, Mobile 375px & 404 | ✅ PASS | 3 | 3 |
| Admin CMS (`/admin`) CRUD & Test Data Cleanup | ✅ PASS | 5 | 5 |

## Flow 1: Home Hero, Team Grid & Role Filter

**Sample data:** Auto-seeded 4 members (`PM`, `BA`, `FE`, `BE`) from `packages/contract/src/seed.ts`

| # | Step | Expected | Observed | Screenshot |
|---|---|---|---|---|
| 1 | Open `/` (`1280x800`) | Hero (`xuansinh4567@gmail.com`, CTA `#team-members`) + 4 seeded cards visible, no horizontal overflow | Rendered cleanly (`scrollWidth <= clientWidth`) | ![](screenshots/20261130-142100/home/01-home-desktop.png) |
| 2 | Click `FE` role filter | Only FE member (`Lê Hoàng Nam`) visible; then `All` restores 4 cards | Filtered accurately | ![](screenshots/20261130-142100/home/02-filter-fe.png) |
| 3 | Resize to `375x812` | 1-column mobile layout with zero horizontal overflow | `scrollWidth <= clientWidth` verified | ![](screenshots/20261130-142100/home/03-home-mobile-375.png) |

## Flow 2: Member Detail Page (`/members/:id`) & 404

**Sample data:** Seeded member `be-xuan-sinh` (`Mai Xuân Sinh`)

| # | Step | Expected | Observed | Screenshot |
|---|---|---|---|---|
| 1 | Click `Xem chi tiết` for Mai Xuân Sinh | Navigates to `/members/be-xuan-sinh`, displays bio, skills, experience, projects, email `xuansinh4567@gmail.com` | Rendered and persisted across `page.reload()` | ![](screenshots/20261130-142100/member-detail/01-detail-desktop.png) |
| 2 | Resize `/members/be-xuan-sinh` to `375x812` | Mobile layout without horizontal overflow | `scrollWidth <= clientWidth` verified | ![](screenshots/20261130-142100/member-detail/02-detail-mobile-375.png) |
| 3 | Open `/members/khong-ton-tai` | Friendly 404 screen + `Quay lại danh sách` link | 404 state shown and Back link returned to `/` | ![](screenshots/20261130-142100/member-detail/03-detail-404.png) |

## Flow 3: Admin CMS (`/admin`) CRUD & Cleanup

**Sample data:** Auto-generated synthetic test member `Trần Kiểm Thử E2E` (`FE`)

| # | Step | Expected | Observed | Screenshot |
|---|---|---|---|---|
| 1 | Open `/admin` | Table lists 4 seeded members with `Sửa` / `Xóa` actions | 4 seeded members displayed | ![](screenshots/20261130-142100/admin-crud/01-admin-list.png) |
| 2 | Create `Trần Kiểm Thử E2E` | Saved via `POST /api/members` and listed in Admin | Added and visible in table | ![](screenshots/20261130-142100/admin-crud/02-admin-created.png) |
| 3 | Open `/` | Newly created member appears in public Team Grid | `Trần Kiểm Thử E2E` visible on `/` | ![](screenshots/20261130-142100/admin-crud/03-home-with-created.png) |
| 4 | Edit member on `/admin` to `Trần Kiểm Thử Updated` | Updated via `PUT /api/members/:id` | Updated name reflected immediately | ![](screenshots/20261130-142100/admin-crud/04-admin-edited.png) |
| 5 | Delete `Trần Kiểm Thử Updated` via `/admin` | Removed via `DELETE /api/members/:id` | Removed from UI and `GET /api/members/fe-tran-kiem-thu-e2e` returns `404` | ![](screenshots/20261130-142100/admin-crud/05-admin-cleanup-deleted.png) |

## Test data cleanup

| Entity | Created by | Removed via | Verified |
|---|---|---|---|
| `Trần Kiểm Thử E2E` (`fe-tran-kiem-thu-e2e`) | Admin CRUD flow | Web UI Delete (`DELETE /api/members/fe-tran-kiem-thu-e2e`) | ✅ `GET` returns `404` ([screenshot](screenshots/20261130-142100/admin-crud/05-admin-cleanup-deleted.png)) |

### Residual test data
- none

## Observations
- Zero uncaught `pageerror` exceptions and zero unexpected `console.error` messages during the entire E2E pass.
- `docker compose up --build` could not be executed locally because `docker` is not installed on this Windows host; GitHub Actions CI workflow (`.github/workflows/ci.yml`) and Dockerfiles (`apps/api/Dockerfile`, `apps/web/Dockerfile`, `docker-compose.yml`) are included and ready for CI/Docker hosts.

## Not covered
- Edge cases, invalid payloads, and network-down error/retry states are covered in Vitest unit/component/HTTP suites (`packages/contract`, `apps/api`, `apps/web`) rather than this happy-path E2E run.
