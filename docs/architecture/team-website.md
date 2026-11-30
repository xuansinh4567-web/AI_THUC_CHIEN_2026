# Design: Team Intro Website (MVP)

**Date:** 2026-11-30  
**Status:** proposed  
**Stack:** Docker + OpenAPI/Zod shared contract; TypeScript 5.x (Node LTS Backend API + Next.js/React + Tailwind CSS Frontend)

---

## Problem

Xây dựng website giới thiệu team 4 thành viên (`PM`, `BA`, `FE`, `BE`) với dữ liệu động lấy từ Backend API (`AC1`–`AC5`), đảm bảo 1 FE và 1 BE có thể phát triển song song theo contract rõ ràng, kiểm thử tự động được ở cả unit/component/E2E và chạy nhất quán qua Docker.

---

## Design

Hệ thống gồm 2 thành phần chính giao tiếp qua REST JSON có schema kiểm chứng kiểu tĩnh lẫn runtime, cùng 1 gói contract dùng chung:

```mermaid
flowchart LR
    Visitor["Browser (Desktop / 375px Mobile)"] -->|"HTTP/HTML + JS"| FE["Frontend (Next.js + React + Tailwind)"]
    FE -->|"GET /api/members?role=...\nGET /api/members/:id\n(validated via Zod)"| BE["Backend API (Node TS + HTTP/REST)"]
    BE -->|"Read/Query"| Store[("Seed JSON / SQLite Store")]
    Contract["Shared Contract (Zod + OpenAPI schema)"] -.->|"types & runtime parse"| FE
    Contract -.->|"types & response validation"| BE
```

### Luồng dữ liệu & Xử lý lỗi
1. Người dùng truy cập trang chủ → FE render ngay **Hero Section** (tĩnh/SSR) kèm CTA trỏ tới `#team-members` và kích hoạt fetch `GET /api/members`.
2. Trong khi chờ API: FE hiển thị **Loading state** (skeleton 4 thẻ).
3. Nếu API lỗi (timeout / HTTP 5xx / sai schema Zod): FE hiển thị **Error state** thân thiện kèm nút **Thử lại** (`Retry`), tuyệt đối không vỡ layout.
4. Nếu API trả về `[]`: FE hiển thị **Empty state** kèm nút quay lại `All`.
5. Khi có dữ liệu: FE hiển thị lưới thành viên (Desktop 4 cột, Tablet 2 cột, Mobile `375px` 1 cột), hỗ trợ lọc `All / PM / BA / FE / BE` và mở **Member Detail Modal/Drawer** (gọi `GET /api/members/:id` hoặc đọc bản ghi chi tiết đã xác thực).

### Deployment shape
- `Dockerfile` multi-stage cho `web` (FE) và `api` (BE), chạy chung qua `docker-compose.yml` cho local dev và môi trường kiểm thử (`verify`).
- Cấu hình (như `PORT`, `API_BASE_URL`, `CORS_ORIGIN`) truyền qua biến môi trường, không hardcode secret hay URL môi trường trong ảnh build.

---

## Language choices

| Component | Language | Why this one | Type gate in CI |
|---|---|---|---|
| `packages/contract` | TypeScript (`strict`) | Chia sẻ 1 schema Zod duy nhất giữa FE và BE để chống lệch schema ở runtime và compile-time | `tsc --noEmit` |
| `apps/api` (Backend) | TypeScript (Node LTS, ESM) | Backend là IO-bound API đọc dữ liệu hồ sơ thành viên; dùng chung TypeScript + Zod với FE giúp team 1 FE + 1 BE không tốn chi phí duy trì 2 ngôn ngữ ở MVP | `tsc --noEmit` + Zod validation |
| `apps/web` (Frontend) | TypeScript + Next.js/React + Tailwind CSS | Ngôn ngữ bắt buộc trên trình duyệt; Tailwind CSS cho responsive nhanh (`375px` / Desktop) không sinh CSS rời rạc | `tsc --noEmit` |

---

## Contracts

Nguồn sự thật duy nhất nằm tại `packages/contract/src/member.ts` (Zod schema + kiểu TypeScript suy xuất, có thể xuất ra OpenAPI JSON):

- **Enum vai trò:** `Role = "PM" | "BA" | "FE" | "BE"`
- **Entity `MemberSummary`:**
  - `id: string` (slug, ví dụ `"pm-nguyen-van-a"`)
  - `name: string`
  - `role: Role`
  - `avatarUrl: string` (URL hợp lệ hoặc đường dẫn ảnh cục bộ)
  - `bio: string`
  - `skills: string[]` (tối thiểu 1 tag)
- **Entity `MemberDetail` (kế thừa `MemberSummary`):**
  - `experience: string[]` (các mốc kinh nghiệm)
  - `featuredProjects: { title: string; summary: string; roleInProject: string }[]`
  - `contacts: { email?: string; linkedin?: string; github?: string }` (tối thiểu 1 kênh)
- **Endpoints:**
  - `GET /api/health` → `200 { status: "ok" }`
  - `GET /api/members?role=ALL|PM|BA|FE|BE` → `200 { items: MemberSummary[], total: number }` | `400 { error: string }` (khi `role` không hợp lệ)
  - `GET /api/members/:id` → `200 { item: MemberDetail }` | `404 { error: string }`

> **Quy tắc biên (Boundary rule):** Mọi response từ BE và mọi input query/params vào BE đều phải `.parse()` / `.safeParse()` qua Zod schema; cấm ép kiểu `as MemberDetail` trên JSON thô.

---

## Test strategy

| Component | Unit / Component Tests | Contract / Integration Tests | E2E Slice |
|---|---|---|---|
| `packages/contract` | `member.test.ts`: kiểm tra schema hợp lệ, từ chối thiếu field bắt buộc hoặc `role` ngoài `PM/BA/FE/BE` | — | — |
| `apps/api` | `members.service.test.ts`: trả đúng 4 thành viên (`PM`, `BA`, `FE`, `BE`), lọc theo từng `role`, trả `404` khi `id` không tồn tại | `members.api.test.ts`: HTTP request thật tới app kiểm tra status code và validate JSON response bằng Zod contract | — |
| `apps/web` | `TeamSection.test.tsx` (Vitest + Testing Library): test đủ 4 trạng thái `loading`, `empty`, `success`, `error` + nút Retry; test lọc `All/PM/BA/FE/BE`; test mở/đóng chi tiết bằng click và phím `Escape` | Mock fetch ở boundary client nhưng parse response qua `packages/contract` để bắt lệch schema | Playwright (`e2e/team-website.spec.ts`): chạy trên Desktop (`1280x800`) và Mobile (`375x812`), xác minh đủ 4 thẻ, filter, modal chi tiết, không lỗi console, kèm screenshot |

---

## Delivery slices

Cắt lát theo **Contract-first** và **Vertical slices** để BE & FE chạy song song:

1. **Slice S0 (`#T1` — Contract-first):** Chốt câu hỏi mở Q1–Q5, tạo `packages/contract` (Zod schema + mock/seed 4 thành viên mẫu). *AC:* `tsc --noEmit` và unit test contract xanh.
2. **Slice S1 (`#T2` — Backend API):** Dựng `apps/api` với `GET /api/health`, `GET /api/members`, `GET /api/members/:id` đọc từ seed data. *AC:* Unit + HTTP contract tests xanh.
3. **Slice S2 (`#T3` — Frontend Hero, Grid, Filter & API states):** Dựng trang chủ kết nối API (có thể phát triển song song với S1 nhờ contract S0), hiển thị Hero + CTA, 4 thẻ thành viên, lọc `All/PM/BA/FE/BE`, đủ 4 trạng thái `loading/empty/success/error`. *AC:* Component tests xanh.
4. **Slice S3 (`#T4` — Member Detail & Responsive Polish):** Dựng Modal/Drawer chi tiết thành viên (kinh nghiệm, dự án tiêu biểu, links) và hoàn thiện responsive `375px` (1 cột) vs Desktop (2/4 cột). *AC:* Component tests + kiểm tra keyboard `Escape` xanh.
5. **Slice S4 (`#T5` — Containerize + E2E Gate):** `docker-compose.yml` + Playwright E2E test toàn flow + `e2e/E2E-REPORT.md` kèm screenshots.

**Chuỗi phụ thuộc còn lại (Critical path):** `S0 (#T1)` → `{S1 (#T2) || S2 (#T3)}` → `S3 (#T4)` → `S4 (#T5)`.

---

## Deviations from the default stack

- **Dùng TypeScript/Node cho Backend thay vì Go + Protobuf/gRPC:**
  - *Lý do:* Hệ thống MVP chỉ là website giới thiệu 4 thành viên với 2 endpoint `GET` đọc dữ liệu seed (IO-bound đơn giản). Việc giữ 1 ngôn ngữ duy nhất (TypeScript + Zod contract dùng chung) cho phép nhóm 1 FE + 1 BE tái sử dụng trực tiếp type/validator, giảm một pipeline build & CI so với Go + protobuf trong phạm vi 1 tuần sprint.
  - *Biên cô lập:* Toàn bộ hợp đồng API vẫn tách riêng tại `packages/contract` — nếu sau này mở rộng thành dịch vụ có ghi dữ liệu phức tạp (Admin CMS, Auth, Notification), có thể chuyển sang `.proto` + Go ở `apps/api` mà không đổi giao diện FE.

---

## Rejected alternatives

1. **Hardcode dữ liệu 4 thành viên ngay trong Frontend:** Bị loại vì vi phạm yêu cầu nghiệp vụ tại AC4 (dữ liệu phải lấy từ Backend API để dễ cập nhật).
2. **Dựng luôn Go + Postgres + Admin CMS ở MVP:** Bị loại vì quá tải cho Sprint 1 (`size:XL`), đi ngược nguyên tắc *make the flow work first, optimize later*.
