# PRD: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30  
**Status:** accepted  
**Owner:** xuansinh4567-web  
**Source brief:** [`docs/product/user-story-team-website.md`](user-story-team-website.md)

---

## Problem

Đối tác, khách hàng tiềm năng và nhà tuyển dụng chưa có một điểm chạm tập trung để xem nhanh năng lực tổng thể của nhóm 4 người (`PM`, `BA`, `FE`, `BE`) và hồ sơ từng thành viên. Hiện tại thông tin năng lực và liên hệ phải gửi rời rạc qua CV/link cá nhân, làm tăng thời gian tìm hiểu và giảm tỷ lệ phản hồi khi cần hợp tác.

*Bằng chứng (Evidence):* Chưa có số liệu đo lường thực tế — hiện dựa trên đề bài Stakeholder tại [`user-story-team-website.md`](user-story-team-website.md) (giả định cần kiểm chứng sau khi phát hành MVP).

---

## Target user

- **Khách truy cập bên ngoài** (đối tác, khách hàng tiềm năng, nhà tuyển dụng): muốn nắm nhanh định hướng của team, lọc đúng vai trò cần tìm (`PM`, `BA`, `FE`, `BE`), mở trang hồ sơ chi tiết và liên hệ qua email `xuansinh4567@gmail.com` hoặc link liên quan.
- **Quản trị viên nội bộ / Team (`PM`, `BA`, `FE`, `BE`)**: cần **Admin CMS** kết nối Backend API để thêm/sửa/xóa thông tin thành viên mà không phải sửa code giao diện, kèm dữ liệu khởi tạo (seeding data) cho 4 vai trò ban đầu.

---

## Success metrics

| Metric | Baseline | Target |
|---|---|---|
| Tỷ lệ phiên truy cập hoàn tất flow (xem danh sách → mở trang chi tiết `/members/:id`) | Unknown — instrument first | ≥ 40% trong 2 tuần đầu sau release `v0.1.0` |
| Tỷ lệ click vào kênh liên hệ (`xuansinh4567@gmail.com` / LinkedIn / GitHub) | Unknown — instrument first | ≥ 10% số phiên mở hồ sơ chi tiết |
| Độ tin cậy API, Admin CMS & hiển thị (`GET/POST/PUT/DELETE /api/members` + Desktop & Mobile `375px`) | 0% (chưa có sản phẩm) | 100% pass qua E2E gate trên build release |

---

## MVP scope — the core journey

**Core Journey:**  
1. **Khách truy cập:** Mở trang chủ `/` → đọc Hero + nút CTA cuộn xuống `#team-members` → xem 4 thẻ thành viên (`PM`, `BA`, `FE`, `BE`) lấy từ Backend API (đã có seeding data) → lọc theo `All / PM / BA / FE / BE` → bấm vào thành viên để mở **trang chi tiết** `/members/:id` xem kinh nghiệm, dự án tiêu biểu và liên hệ qua email `xuansinh4567@gmail.com` / LinkedIn / GitHub.  
2. **Admin:** Truy cập `/admin` (Admin CMS) để xem danh sách, thêm, chỉnh sửa hoặc xóa thành viên và thấy thay đổi phản ánh ngay trên trang chủ `/`.

### P0 User Stories (MVP)

#### Story P0-1: Tổng quan Team, Hero CTA & Thông tin liên hệ Email (AC1, AC5)
**Story:** As a khách truy cập, I want to see the team's name, slogan, working orientation, contact email (`xuansinh4567@gmail.com`), and a CTA button scrolling to `#team-members`, so that I immediately understand the team and reach their profiles or contact email.  
**Acceptance criteria:**
- [ ] Hero section hiển thị tên team, slogan, mô tả ngắn định hướng làm việc và email liên hệ chính `xuansinh4567@gmail.com` (`mailto:xuansinh4567@gmail.com`).
- [ ] Nút CTA cuộn xuống khu vực `#team-members` (danh sách thành viên).
- [ ] Bố cục không tràn ngang (no horizontal overflow) trên Desktop (`>= 1024px`) và Mobile (`375px`).

#### Story P0-2: Danh sách 4 thành viên, Seeding Data & Lọc theo vai trò (AC2, AC3, AC4, AC5)
**Story:** As a khách truy cập, I want to view the 4 seeded team members (`PM`, `BA`, `FE`, `BE`) fetched from the Backend API and filter them by role, so that I can quickly evaluate each role even under loading or network error states.  
**Acceptance criteria:**
- [ ] Backend có seeding data khởi tạo sẵn 4 thành viên ứng với 4 vai trò: `PM`, `BA`, `FE`, `BE`.
- [ ] Khi tải trang `/`, FE gọi `GET /api/members` và hiển thị đủ thẻ thành viên (ảnh đại diện có fallback, họ tên, vai trò, bio ngắn, tags kỹ năng).
- [ ] Bộ lọc vai trò gồm 5 lựa chọn: `All`, `PM`, `BA`, `FE`, `BE`; chọn vai trò nào chỉ hiển thị thành viên có vai trò đó.
- [ ] Đủ 4 trạng thái UI: `loading` (skeleton/spinner), `empty` (thông báo rõ ràng), `success`, `error` (thông báo thân thiện + nút Retry, không vỡ layout).
- [ ] Responsive: Desktop 4 cột (`>= 1024px`) / 2 cột (`768px–1023px`), Mobile (`375px`) 1 cột.

#### Story P0-3: Trang chi tiết thành viên `/members/:id` (AC2, AC4)
**Story:** As a khách truy cập, I want to navigate to a dedicated member profile page `/members/:id`, so that I can read full experience, featured projects, and contact links (`xuansinh4567@gmail.com`, LinkedIn, GitHub) and share or reload the URL directly.  
**Acceptance criteria:**
- [ ] Bấm vào thẻ thành viên hoặc nút **Xem chi tiết** điều hướng tới route `/members/:id` và tải dữ liệu từ `GET /api/members/:id`.
- [ ] Trang chi tiết hiển thị đầy đủ: ảnh, họ tên, vai trò, bio, kỹ năng, kinh nghiệm, dự án tiêu biểu cá nhân và link liên hệ (có `xuansinh4567@gmail.com` + LinkedIn/GitHub mở tab mới `rel="noopener noreferrer"`).
- [ ] Có nút quay lại danh sách (`/`) và hiển thị trạng thái `404 Not Found` thân thiện khi `:id` không tồn tại.

#### Story P0-4: Admin CMS quản lý thành viên `/admin` (Q2, AC4)
**Story:** As an admin/team member, I want a dedicated Admin CMS page (`/admin`) backed by persistent CRUD APIs, so that I can create, update, or delete member profiles without editing source code.  
**Acceptance criteria:**
- [ ] BE cung cấp CRUD API: `POST /api/members`, `PUT /api/members/:id`, `DELETE /api/members/:id` lưu bền vững vào SQLite database (không mất khi restart server), validate đầu vào bằng Zod contract.
- [ ] Trang `/admin` hiển thị danh sách thành viên hiện có và cho phép Thêm mới, Chỉnh sửa, Xóa thành viên với thông báo validation/thành công/lỗi rõ ràng.
- [ ] Mọi thay đổi trên `/admin` phản ánh ngay khi quay lại `/` và `/members/:id`.

---

## Later phases

- **P1 — Form gửi tin nhắn liên hệ trực tiếp:** Thêm form gửi lời nhắn + lưu trữ/gửi mail thay cho chỉ hiển thị `mailto:xuansinh4567@gmail.com`.
- **P1 — Mục Dự án tiêu biểu của Team (`Q3` — skipped ở MVP):** Khu vực showcase dự án chung của cả nhóm 4 người.
- **P2 — Phân quyền nâng cao cho Admin CMS:** Đăng nhập đa tài khoản/RBAC nếu mở rộng ngoài nhóm nội bộ.

---

## Out of scope

- **Hệ thống phân quyền người dùng công khai (Public Auth / Signup):** Khách truy cập không cần đăng nhập.
- **Đa ngôn ngữ (i18n) tự động:** MVP dùng Tiếng Việt thống nhất.
- **Blog / Thanh toán / Notification realtime:** Không nằm trong phạm vi MVP.

---

## Decided

| ID | Câu hỏi | Quyết định của Stakeholder | Người quyết định | Nguồn |
|---|---|---|---|---|
| **Q1** | Liên hệ hợp tác: form hay hiển thị link? | Hiển thị email `xuansinh4567@gmail.com` (cùng link liên hệ trên hồ sơ); chưa làm form gửi trực tiếp | `xuansinh4567-web` | User reply (2026-11-30) |
| **Q2** | Quản lý dữ liệu thành viên ở MVP bằng cách nào? | **Bằng Admin CMS** (CRUD qua giao diện quản trị + Backend API) | `xuansinh4567-web` | User reply (2026-11-30) |
| **Q3** | Có đưa mục "Dự án tiêu biểu của Team" vào MVP không? | **SKIP** — cắt khỏi MVP, giữ ở Later phases | `xuansinh4567-web` | User reply (2026-11-30) |
| **Q4** | Xem chi tiết thành viên theo dạng nào? | **Dạng trang** riêng (`/members/:id`) | `xuansinh4567-web` | User reply (2026-11-30) |
| **Q5** | CTA ở Hero trỏ tới đâu và dữ liệu ban đầu thế nào? | Trỏ tới `#team-members` và **đi kèm tạo seeding data** | `xuansinh4567-web` | User reply (2026-11-30) |

---

## Open questions & assumptions

- **Giả định bảo mật Admin CMS ở MVP:** Để giữ luồng Admin CMS gọn trong Sprint 1 (`make the flow work first`), API ghi (`POST/PUT/DELETE`) và `/admin` dùng cơ chế cấu hình tùy chọn qua biến môi trường `ADMIN_PASSCODE` (header `x-admin-key`; nếu không đặt ở môi trường dev local thì cho phép thao tác trực tiếp để kiểm thử). Nâng cấp auth đầy đủ là việc của P2.
- **Baseline metrics:** Chưa có công cụ đo traffic trước release — instrument sau khi deploy `v0.1.0`.
