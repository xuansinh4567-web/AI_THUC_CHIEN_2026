# Design: Team Intro Website + Admin CMS (MVP)

**Date:** 2026-11-30  
**Status:** accepted  
**Stack:** Docker + Zod shared contract; TypeScript 5.x (Node 24 LTS + `node:sqlite` Backend API; Next.js/React + Tailwind CSS Frontend)

---

## Problem

Xây dựng website giới thiệu team 4 thành viên (`PM`, `BA`, `FE`, `BE`) với trang chủ `/`, trang chi tiết thành viên `/members/:id` (`Q4`), trang quản trị Admin CMS `/admin` (`Q2`), email liên hệ `xuansinh4567@gmail.com` (`Q1`), CTA `#team-members` và seeding data khởi tạo (`Q5`). Toàn bộ dữ liệu được lưu bền vững qua Backend API và kiểm chứng kiểu dữ liệu ở cả compile-time lẫn runtime.

---

## Design

Hệ thống gồm 3 workspace packages trong monorepo TypeScript:

```mermaid
flowchart LR
    Visitor["Visitor Browser (Desktop / 375px)"] -->|"GET / , GET /members/:id"| Web["Frontend: apps/web (Next.js + React + Tailwind)"]
    Admin["Admin Browser (/admin)"] -->|"CRUD UI"| Web
    Web -->|"REST JSON (validated via Zod)"| Api["Backend: apps/api (Node 24 LTS HTTP/REST)"]
    Api -->|"SQL queries (idempotent seed)"| DB[("SQLite DB (node:sqlite)")]
    Contract["Shared: packages/contract (Zod Schemas + Seed Data)"] -.->|"Types & .parse()"| Web
    Contract -.->|"Types & .parse()"| Api
```

### Luồng dữ liệu & Xử lý lỗi
1. **Trang chủ (`/`):** Render Hero Section (tên team, slogan, mô tả, email `mailto:xuansinh4567@gmail.com`, nút CTA cuộn tới `#team-members`), gọi `GET /api/members`. Xử lý đủ 4 trạng thái `loading` (skeleton), `empty`, `success` (lưới 4 cột Desktop / 2 cột Tablet / 1 cột `375px` + filter `All/PM/BA/FE/BE`), và `error` (thông báo + nút Retry).
2. **Trang chi tiết (`/members/[id]`):** Đọc `GET /api/members/:id`; hiển thị đầy đủ kinh nghiệm, dự án tiêu biểu cá nhân, email `xuansinh4567@gmail.com` + LinkedIn/GitHub; trả giao diện `404` thân thiện nếu không tồn tại và nút quay về `/`.
3. **Trang Admin CMS (`/admin`):** Liệt kê danh sách thành viên, cung cấp form Tạo mới (`POST /api/members`), Cập nhật (`PUT /api/members/:id`), Xóa (`DELETE /api/members/:id`) và nút/API khôi phục hoặc khởi tạo từ seeding data khi cần.
4. **Seeding data (`Q5`):** Khi `apps/api` khởi tạo database lần đầu (bảng `members` đang trống) hoặc chạy lệnh `npm run seed`, hệ thống nạp 4 thành viên mẫu (`PM`, `BA`, `FE`, `BE`) có thông tin đầy đủ và email `xuansinh4567@gmail.com`.

### Deployment shape
- `Dockerfile` multi-stage cho `apps/api` và `apps/web`, kết hợp trong `docker-compose.yml` với volume lưu SQLite (`DATA_DIR`).
- Biến môi trường: `PORT`, `DATABASE_PATH`, `NEXT_PUBLIC_API_BASE_URL`, `ADMIN_PASSCODE` (tùy chọn). Không bake secret vào image.

---

## Language choices

| Component | Language | Why this one | Type gate in CI |
|---|---|---|---|
| `packages/contract` | TypeScript (`strict`) | Chia sẻ 1 schema Zod + dữ liệu seed chuẩn giữa FE, BE và tests để triệt tiêu lệch schema | `tsc --noEmit` |
| `apps/api` | TypeScript (Node 24 LTS, ESM, `node:sqlite`) | API CRUD nhẹ, IO-bound; Node 24 tích hợp sẵn `node:sqlite` không cần native build phức tạp và dùng chung Zod contract với FE | `tsc --noEmit` + Zod validation |
| `apps/web` | TypeScript + Next.js/React + Tailwind CSS | Ngôn ngữ bắt buộc trên trình duyệt; hỗ trợ routing `/`, `/members/[id]`, `/admin` và responsive `375px` bằng Tailwind | `tsc --noEmit` |

---

## Contracts

Nguồn sự thật duy nhất tại `packages/contract/src/member.ts`:

- **Enum `RoleSchema`:** `"PM" | "BA" | "FE" | "BE"`
- **`FeaturedProjectSchema`:** `{ title: string; summary: string; roleInProject: string }`
- **`ContactLinksSchema`:** `{ email: string (email hợp lệ, mặc định xuansinh4567@gmail.com); linkedin?: string; github?: string }`
- **`MemberSchema`:**
  - `id: string` (slug URL-safe, ví dụ `"pm-minh-anh"`)
  - `name: string`
  - `role: Role`
  - `avatarUrl: string`
  - `bio: string`
  - `skills: string[]` (tối thiểu 1 tag)
  - `experience: string[]`
  - `featuredProjects: FeaturedProject[]`
  - `contacts: ContactLinks`
  - `createdAt: string` / `updatedAt: string`
- **`CreateMemberInputSchema` / `UpdateMemberInputSchema`:** Schema validate payload từ Admin CMS.
- **Endpoints:**
  - `GET /api/health` → `200 { status: "ok", memberCount: number }`
  - `GET /api/members?role=ALL|PM|BA|FE|BE` → `200 { items: Member[], total: number }` | `400 { error: string }`
  - `GET /api/members/:id` → `200 { item: Member }` | `404 { error: string }`
  - `POST /api/members` → `201 { item: Member }` | `400 { error: string, details?: unknown }` | `409 { error: string }`
  - `PUT /api/members/:id` → `200 { item: Member }` | `400` | `404`
  - `DELETE /api/members/:id` → `200 { deleted: true, id: string }` | `404`

> **Quy tắc biên:** Mọi request body/query ở BE và mọi response JSON đọc ở FE phải đi qua `.safeParse()` / `.parse()` của Zod; cấm ép kiểu `as` trên JSON chưa validate.

---

## Test strategy

| Component | Unit / Component Tests | Contract / Integration Tests | E2E Slice |
|---|---|---|---|
| `packages/contract` | `member.test.ts` (Vitest): kiểm tra schema đọc/tạo/sửa, validate email, từ chối `role` sai, kiểm tra đủ 4 vai trò trong `SEED_MEMBERS` | — | — |
| `apps/api` | `members.repository.test.ts`: test SQLite CRUD + idempotent seeding trên DB `:memory:` hoặc file tạm | `members.http.test.ts`: gọi HTTP thật qua `GET/POST/PUT/DELETE` và kiểm tra response khớp Zod schema | — |
| `apps/web` | Component tests (Vitest + Testing Library): trang `/` (4 states `loading/empty/success/error`, filter, CTA `#team-members`, email `xuansinh4567@gmail.com`), trang `/members/[id]` (`success`, `404`), trang `/admin` (form tạo/sửa/xóa) | Validate mock API payloads qua `packages/contract` | Playwright (`e2e/team-website.spec.ts`): test luồng khách `/` → filter → `/members/:id`, luồng Admin `/admin` tạo/sửa/xóa và verify lại trên `/` ở Desktop (`1280x800`) và Mobile (`375x812`) kèm screenshot |

---

## Delivery slices

1. **Slice S0 (`#2` — Contract + Seeding Data):** Chốt PRD/Design `accepted`, tạo `packages/contract` (Zod schemas + `SEED_MEMBERS` 4 thành viên `PM`, `BA`, `FE`, `BE` với `xuansinh4567@gmail.com`) + unit tests.
2. **Slice S1 (`#3` — Backend API + SQLite + Seeding):** Dựng `apps/api` với SQLite store, auto-seed & `npm run seed`, các endpoint `GET/POST/PUT/DELETE /api/members`, unit + HTTP contract tests.
3. **Slice S2 (`#4` — Frontend `/` Hero, Team Grid, Filter & API States):** Trang chủ kết nối `GET /api/members`, Hero CTA `#team-members`, email `xuansinh4567@gmail.com`, filter `All/PM/BA/FE/BE`, đủ 4 trạng thái UI.
4. **Slice S3 (`#5` — Frontend `/members/[id]` Page & Responsive `375px`):** Trang chi tiết thành viên dạng page riêng, nút Back, xử lý `404`, responsive Desktop (2/4 cột) & Mobile (`375px` 1 cột).
5. **Slice S4 (`#9` — Frontend Admin CMS `/admin`):** Giao diện quản trị thêm/sửa/xóa thành viên kết nối CRUD API + component tests.
6. **Slice S5 (`#6` — Containerize + Playwright E2E Gate):** `docker-compose.yml` + Playwright E2E test toàn flow (Visitor + `/members/[id]` + `/admin`) + `e2e/E2E-REPORT.md`.

**Critical path:** `S0 (#2)` → `{S1 (#3) || S2 (#4)}` → `{S3 (#5), S4 (#9)}` → `S5 (#6)`.

---

## Deviations from the default stack

- **Dùng TypeScript/Node 24 LTS + `node:sqlite` cho Backend thay vì Go + Protobuf/gRPC:**
  - *Lý do:* Hệ thống là CRUD API cỡ nhỏ cho 1 thực thể `Member`, dùng chung TypeScript + Zod contract trực tiếp giữa `apps/web` và `apps/api` giúp nhóm 1 FE + 1 BE ship đủ cả public site lẫn Admin CMS trong 1 sprint mà không tăng chi phí bảo trì nhiều ngôn ngữ.
  - *Biên cô lập:* Contract tách riêng tại `packages/contract`; nếu sau này tách service lớn hơn có thể thay `apps/api` bằng Go + `.proto` mà giữ nguyên giao diện `apps/web`.

---

## Rejected alternatives

1. **Chỉ dùng file JSON tĩnh không có Admin CMS:** Bị loại theo quyết định `Q2` của Stakeholder (yêu cầu quản lý bằng Admin CMS).
2. **Hiển thị chi tiết thành viên bằng Modal/Drawer:** Bị loại theo quyết định `Q4` của Stakeholder (chọn dạng trang riêng `/members/:id`).
3. **Đưa mục Dự án tiêu biểu của Team vào MVP:** Bị cắt theo quyết định `Q3: SKIP`.
