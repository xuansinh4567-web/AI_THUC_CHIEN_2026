# PRD: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30  
**Status:** draft  
**Owner:** xuansinh4567-web  
**Source brief:** [`docs/product/user-story-team-website.md`](user-story-team-website.md)

---

## Problem

Đối tác, khách hàng tiềm năng và nhà tuyển dụng chưa có một điểm chạm tập trung để xem nhanh năng lực tổng thể của nhóm 4 người (`PM`, `BA`, `FE`, `BE`) và hồ sơ từng thành viên. Hiện tại thông tin năng lực và liên hệ phải gửi rời rạc qua CV/link cá nhân, làm tăng thời gian tìm hiểu và giảm tỷ lệ phản hồi khi cần hợp tác.

*Bằng chứng (Evidence):* Chưa có số liệu đo lường thực tế — hiện dựa trên đề bài Stakeholder tại [`user-story-team-website.md`](user-story-team-website.md) (giả định cần kiểm chứng sau khi phát hành MVP).

---

## Target user

- **Khách truy cập bên ngoài** (đối tác, khách hàng tiềm năng, nhà tuyển dụng): muốn nắm nhanh định hướng của team, lọc đúng vai trò cần tìm (`PM`, `BA`, `FE`, `BE`), xem kinh nghiệm/dự án tiêu biểu và bấm liên hệ trong dưới 1 phút.
- **Nhóm phát triển nội bộ** (`PM`, `BA`, `FE`, `BE`): cần tách dữ liệu hồ sơ qua Backend API (không hardcode trong UI) để dễ cập nhật nội dung thành viên mà không sửa code frontend.

---

## Success metrics

| Metric | Baseline | Target |
|---|---|---|
| Tỷ lệ phiên truy cập hoàn tất flow (xem danh sách → mở chi tiết ≥ 1 thành viên) | Unknown — instrument first | ≥ 40% trong 2 tuần đầu sau release `v0.1.0` |
| Tỷ lệ click vào link liên hệ (`Email` / `LinkedIn` / `GitHub`) từ hồ sơ chi tiết | Unknown — instrument first | ≥ 10% số phiên mở hồ sơ chi tiết |
| Độ tin cậy tải trang & API (`GET /api/members` thành công + hiển thị đầy đủ trên Desktop & Mobile `375px`) | 0% (chưa có sản phẩm) | 100% pass qua E2E gate trên build release |

---

## MVP scope — the core journey

**Core Journey:** Khách truy cập mở trang chủ → đọc phần Hero giới thiệu team và bấm CTA để cuộn tới danh sách 4 thành viên lấy từ Backend API → lọc theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`) → bấm vào thẻ thành viên ("Xem chi tiết") để xem kinh nghiệm, dự án tiêu biểu và nhấn link liên hệ trên cả Desktop và Mobile (`375px`).

### P0 User Stories (MVP)

#### Story P0-1: Tổng quan Team & Hero CTA (AC1, AC5)
**Story:** As a khách truy cập, I want to see the team's name, slogan, short working orientation, and a primary CTA button, so that I immediately understand who the team is and jump to the team profiles.  
**Acceptance criteria:**
- [ ] Hero section hiển thị tên team, slogan và mô tả ngắn định hướng làm việc.
- [ ] Nút CTA đưa người dùng cuộn mượt xuống khu vực danh sách thành viên (`#team-members`).
- [ ] Bố cục không tràn ngang (no horizontal overflow) trên viewport Desktop (`>= 1024px`) và Mobile (`375px`).

#### Story P0-2: Danh sách 4 thành viên & Lọc theo vai trò từ Backend API (AC2, AC3, AC4, AC5)
**Story:** As a khách truy cập, I want to view all 4 team members (`PM`, `BA`, `FE`, `BE`) fetched dynamically from the Backend API and filter them by role, so that I can quickly evaluate the role I care about even under loading or network failure states.  
**Acceptance criteria:**
- [ ] Khi tải trang, FE gọi `GET /api/members` và hiển thị đủ 4 thẻ tương ứng 4 vai trò: `PM`, `BA`, `FE`, `BE`.
- [ ] Mỗi thẻ hiển thị đủ: ảnh đại diện (có fallback khi lỗi ảnh), họ tên, vai trò (`PM`/`BA`/`FE`/`BE`), bio ngắn, và danh sách tag kỹ năng nổi bật.
- [ ] Bộ lọc vai trò gồm 5 lựa chọn: `All`, `PM`, `BA`, `FE`, `BE`; chọn vai trò nào chỉ hiển thị thành viên có vai trò đó (cập nhật tức thì hoặc qua query `?role=`).
- [ ] Trạng thái `loading` hiển thị skeleton/spinner; trạng thái `empty` hiển thị thông báo rõ ràng; trạng thái `error` hiển thị thông báo thân thiện kèm nút **Thử lại** (Retry), không vỡ layout.
- [ ] Responsive: Desktop hiển thị lưới 2 hoặc 4 cột (`>= 1024px`: 4 cột, `768px–1023px`: 2 cột); Mobile (`375px`) hiển thị 1 cột.

#### Story P0-3: Hồ sơ chi tiết thành viên & Liên hệ nhanh (AC2, AC4)
**Story:** As a khách truy cập, I want to open a member's detailed profile with their experience, featured projects, and contact links, so that I can verify their capability and contact them directly.  
**Acceptance criteria:**
- [ ] Bấm vào thẻ thành viên hoặc nút **Xem chi tiết** sẽ mở hồ sơ chi tiết (lấy dữ liệu từ `GET /api/members/:id` hoặc payload chi tiết đã định nghĩa trong contract).
- [ ] Hồ sơ chi tiết hiển thị đầy đủ: kinh nghiệm làm việc, danh sách dự án tiêu biểu, và tối thiểu 1 kênh liên hệ hợp lệ (`Email` dạng `mailto:`, `LinkedIn`, hoặc `GitHub` mở tab mới an toàn `rel="noopener noreferrer"`).
- [ ] Có thể đóng hồ sơ chi tiết bằng nút đóng hoặc phím `Escape` (keyboard accessible) và không làm mất bộ lọc vai trò đang chọn.

---

## Later phases

- **P1 — Form liên hệ trực tiếp:** Cho phép khách gửi tin nhắn liên hệ ngay trên website kèm API lưu/chuyển tiếp thông báo. *Lý do hoãn:* MVP đã cho phép liên hệ qua `mailto:` / LinkedIn / GitHub để kiểm chứng nhu cầu trước.
- **P1 — Mục Dự án tiêu biểu của Team:** Showcase các dự án chung của cả nhóm 4 người. *Lý do hoãn:* Cần dữ liệu case study thật; MVP tập trung vào năng lực từng vai trò.
- **P2 — Trang quản trị (Admin CMS):** Giao diện CRUD để thành viên tự cập nhật hồ sơ mà không sửa seed/DB. *Lý do hoãn:* Nhóm cố định 4 người, cập nhật tần suất thấp ở giai đoạn đầu.

---

## Out of scope

- **Đăng nhập / phân quyền người dùng (Auth):** Không cần tài khoản để xem website giới thiệu public.
- **Đa ngôn ngữ (i18n) tự động:** MVP dùng 1 ngôn ngữ thống nhất (Tiếng Việt) để ship nhanh flow đầu-cuối.
- **Blog / Tin tức / Thanh toán:** Không phục vụ mục tiêu chính của MVP.

---

## Decided

*(Chưa có quyết định chính thức từ con người — mọi câu hỏi dưới đây đang ở trạng thái chờ xác nhận trước khi chạy sprint tự động.)*

---

## Open questions & assumptions

| ID | Câu hỏi | Default đề xuất (chưa được duyệt) | Người quyết định | Trạng thái |
|---|---|---|---|---|
| **Q1** | Liên hệ hợp tác: dùng form gửi tin nhắn trực tiếp hay chỉ link `Email / LinkedIn / GitHub`? | Chỉ dùng link `Email / LinkedIn / GitHub` (form đưa sang P1) | Product / Stakeholder | ❓ open |
| **Q2** | Quản lý dữ liệu 4 thành viên ở Backend trong giai đoạn MVP bằng cách nào (khi chưa có Admin)? | Seed file JSON / SQLite ở Backend; cập nhật qua file seed/DB | Architect / BE | ❓ open |
| **Q3** | Có đưa mục "Dự án tiêu biểu của Team" vào MVP không? | Không — hoãn sang P1 (Sprint 2) | Product / PM | ❓ open |
| **Q4** | Xem chi tiết thành viên (AC2) hiển thị bằng Modal/Drawer hay trang `/members/:id`? | Modal/Drawer trên cùng trang để giữ ngữ cảnh bộ lọc và hỗ trợ phím `Escape` | BA / FE | ❓ open |
| **Q5** | Nút CTA ở Hero (AC1) trỏ xuống khu vực nào? | Cuộn xuống `#team-members` (danh sách 4 thành viên) | BA / FE | ❓ open |
