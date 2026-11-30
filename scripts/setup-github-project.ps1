<#
.SYNOPSIS
  Bootstrap labels, Sprint 1 issues (per open-sdlc-skills), and link them to GitHub Project #4 (AI_THUC_CHIEN).

.DESCRIPTION
  Prerequisites:
    1. GitHub CLI (`gh`) installed: https://cli.github.com/
    2. Authenticated with project scope:
       gh auth login -s project,repo
       (or `gh auth refresh -s project` if already logged in)
#>

$ErrorActionPreference = "Stop"

$Repo = "xuansinh4567-web/AI_THUC_CHIEN_2026"
$ProjectOwner = "xuansinh4567-web"
$ProjectNumber = 4

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Error "GitHub CLI (gh) is not installed or not on PATH. Install from https://cli.github.com/ and run 'gh auth login -s project,repo'."
}

Write-Host "1. Ensuring open-sdlc-skills labels exist on $Repo..."
$labels = @(
    @{ Name = "bug"; Color = "d73a4a"; Desc = "A defect - behavior differs from what was specified" },
    @{ Name = "feature-request"; Color = "a2eeef"; Desc = "New or changed user-visible capability" },
    @{ Name = "epic"; Color = "3e4b9e"; Desc = "Umbrella that groups child issues" },
    @{ Name = "ci"; Color = "fbca04"; Desc = "Pipeline, build, test-infra, E2E work" },
    @{ Name = "docs"; Color = "0075ca"; Desc = "Documentation and contract specs" },
    @{ Name = "security"; Color = "b60205"; Desc = "Vulnerability, hardening, compliance gap" },
    @{ Name = "chore"; Color = "cfd3d7"; Desc = "Maintenance, deps, cleanup" },
    @{ Name = "product"; Color = "1d76db"; Desc = "Product PRD / P0 story" },
    @{ Name = "sprint"; Color = "5319e7"; Desc = "Sprint umbrella issue" },
    @{ Name = "release"; Color = "3e4b9e"; Desc = "Release verification ticket" },
    @{ Name = "phase-1-flow"; Color = "0e8a16"; Desc = "Phase 1: make the end-to-end flow work" },
    @{ Name = "phase-2-optimize"; Color = "fef2c0"; Desc = "Phase 2: optimize or expand after flow works" },
    @{ Name = "needs-verification"; Color = "fbca04"; Desc = "Cannot be proven by CI alone - verify on deployed env" },
    @{ Name = "awaiting-verification"; Color = "c5def5"; Desc = "Merged, waiting on batched release verification" },
    @{ Name = "needs-decision"; Color = "d93f0b"; Desc = "Waiting on human decision before implementation" },
    @{ Name = "size:S"; Color = "c2e0c6"; Desc = "Under ~1h agent build time" },
    @{ Name = "size:M"; Color = "bfdadc"; Desc = "1-4h agent build time" },
    @{ Name = "size:L"; Color = "d4c5f9"; Desc = "4h-1d agent build time" }
)

foreach ($l in $labels) {
    gh label create $l.Name --repo $Repo -c $l.Color -d $l.Desc 2>$null | Out-Null
}

function New-SdclIssue {
    param(
        [string]$Title,
        [string]$Body,
        [string[]]$Labels
    )
    $labelArg = $Labels -join ","
    $url = gh issue create --repo $Repo --title $Title --body $Body --label $labelArg
    $number = ($url -split "/")[-1]
    Write-Host "  Created #$number : $Title"
    gh project item-add $ProjectNumber --owner $ProjectOwner --url $url | Out-Null
    return @{ Number = $number; Url = $url }
}

Write-Host "2. Creating Release Verification Ticket..."
$t6Body = @"
## Release
**Since:** _initial_ · **Tag:** _not cut_ · **Tag commit:** _none yet_
**Deployed to dev:** _not yet_
**Deployed to prod:** _n/a_
**Post-release verification:** _not started_

## Verification rows
Every item that needs a check against a deployed environment and ships with this release. Nothing here blocks a merge or the cut; everything here is verified in one batched pass on the released version.

| Source | Sprint | Verify | Expected | Env / version | Status | Verified on |
|---|---|---|---|---|---|---|
| (filled after child issues created) | | | | | | |

Status legend: ⏳ awaiting deploy · 🔍 ready to verify · ✅ verified on `<commit>` · ❌ failed (defect #N) · ⚠️ not verified · ⏭ waived
"@
$t6 = New-SdclIssue -Title "Release verification: next release (v0.1.0)" -Body $t6Body -Labels @("epic", "release")

Write-Host "3. Creating Phase 1 Child Issues..."
$t1Body = @"
**Blocked by:** none
**Estimate:** build 1h · CI+review 1h · wait human Q1-Q5 → ships after Q1-Q5 answered
**Waiting on:** Q1-Q5 (open questions on umbrella)

## Scope
- Chốt 5 câu hỏi mở (Q1-Q5) với Stakeholder trong PRD `docs/product/team-website.md` và cập nhật trạng thái `accepted`.
- Khởi tạo `packages/contract` (Zod schema cho `Role`, `MemberSummary`, `MemberDetail`, `GET /api/members`, `GET /api/members/:id`) + seed mẫu 4 thành viên (`PM`, `BA`, `FE`, `BE`).

## Acceptance Criteria
- [ ] Q1-Q5 được trả lời và ghi vào mục `## Decided` của PRD.
- [ ] `docs/architecture/team-website.md` được duyệt (`accepted`).
- [ ] `tsc --noEmit` và unit test cho Zod contract chạy xanh.
"@
$t1 = New-SdclIssue -Title "Chốt PRD (Q1-Q5) & Contract Schema cho Team API" -Body $t1Body -Labels @("docs", "phase-1-flow", "needs-decision", "size:S")

$t2Body = @"
**Blocked by:** #$($t1.Number)
**Estimate:** build 3h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-03 / P80 2026-12-05
**Waiting on:** #$($t1.Number)

## Scope
Xây dựng Backend API (`apps/api`) đọc dữ liệu 4 thành viên (`PM`, `BA`, `FE`, `BE`) từ seed store, validate input/output qua `packages/contract`.

## Acceptance Criteria
- [ ] `GET /api/health` trả về `200 { status: "ok" }`.
- [ ] `GET /api/members` trả đủ 4 thành viên (`PM`, `BA`, `FE`, `BE`); hỗ trợ query `?role=ALL|PM|BA|FE|BE`, trả `400` nếu `role` không hợp lệ.
- [ ] `GET /api/members/:id` trả về `MemberDetail` (`200`) hoặc `404` nếu không tồn tại.
- [ ] Unit tests + HTTP contract tests + `tsc --noEmit` xanh.
"@
$t2 = New-SdclIssue -Title "BE: Implement /api/members & /api/members/:id với seed 4 thành viên" -Body $t2Body -Labels @("feature-request", "product", "phase-1-flow", "size:M")

$t3Body = @"
**Blocked by:** #$($t1.Number)
**Estimate:** build 3h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-04 / P80 2026-12-06
**Waiting on:** #$($t1.Number)

## Scope
Dựng giao diện trang chủ (`apps/web`): Hero Section + nút CTA, lưới 4 thẻ thành viên lấy động từ Backend API, bộ lọc vai trò `All / PM / BA / FE / BE`, và đầy đủ trạng thái `loading / empty / success / error`.

## Acceptance Criteria
- [ ] Hero hiển thị tên team, slogan, mô tả ngắn và CTA cuộn xuống `#team-members` (AC1).
- [ ] Hiển thị 4 thẻ (`PM`, `BA`, `FE`, `BE`) với ảnh đại diện, họ tên, vai trò, bio ngắn, tags kỹ năng (AC2).
- [ ] Bộ lọc `All`, `PM`, `BA`, `FE`, `BE` lọc đúng danh sách (AC3).
- [ ] Có skeleton loading, empty state, và thông báo lỗi thân thiện kèm nút Retry khi API lỗi (AC4).
- [ ] Component tests (Vitest + Testing Library) pass cho cả 4 trạng thái.

**Verify on dev:** Mở `/` → xác nhận Hero CTA cuộn tới `#team-members`, lọc từng vai trò `PM/BA/FE/BE`, và test ngắt API để kiểm tra Error state + Retry.
"@
$t3 = New-SdclIssue -Title "FE: Hero Section, Team Grid 4 thành viên, Role Filter & API States" -Body $t3Body -Labels @("feature-request", "product", "phase-1-flow", "needs-verification", "size:M")

$t4Body = @"
**Blocked by:** #$($t3.Number)
**Estimate:** build 2h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-06 / P80 2026-12-08
**Waiting on:** #$($t3.Number)

## Scope
Hoàn thiện luồng xem chi tiết thành viên (kinh nghiệm, dự án tiêu biểu, link liên hệ) và kiểm tra responsive trên Desktop và Mobile `375px`.

## Acceptance Criteria
- [ ] Nhấn vào thẻ thành viên / nút "Xem chi tiết" hiển thị đầy đủ kinh nghiệm, dự án tiêu biểu, link Email/LinkedIn/GitHub (AC2).
- [ ] Đóng được chi tiết bằng nút đóng hoặc phím `Escape`, giữ nguyên trạng thái bộ lọc hiện tại.
- [ ] Responsive chuẩn: Desktop 2/4 cột (`>=1024px` 4 cột), Mobile `375px` 1 cột không tràn ngang (AC5).

**Verify on dev:** Kiểm tra trên viewport `1280x800` và `375x812`: mở chi tiết 1 thành viên, xác nhận đầy đủ thông tin + link liên hệ, đóng bằng `Escape`.
"@
$t4 = New-SdclIssue -Title "FE: Member Detail view & Responsive Desktop/Mobile (375px)" -Body $t4Body -Labels @("feature-request", "product", "phase-1-flow", "needs-verification", "size:M")

$t5Body = @"
**Blocked by:** #$($t2.Number), #$($t4.Number)
**Estimate:** build 2h · CI+review 1h · deploy+verify wait 1d → P50 2026-12-08 / P80 2026-12-10
**Waiting on:** #$($t2.Number), #$($t4.Number)

## Scope
Đóng gói Docker Compose (`web` + `api`), viết Playwright E2E test cho toàn bộ MVP happy-path (`AC1`-`AC5`) và xuất `e2e/E2E-REPORT.md` kèm screenshots.

## Acceptance Criteria
- [ ] `docker compose up` khởi động được cả `web` và `api` với `/api/health` trả `200`.
- [ ] Playwright E2E pass trên Desktop & Mobile (`375px`) không lỗi console.
- [ ] Có `e2e/E2E-REPORT.md` và ảnh chụp từng bước.

**Verify on dev:** Chạy E2E suite trên URL triển khai và đối chiếu với release ticket #$($t6.Number).
"@
$t5 = New-SdclIssue -Title "QA/DevOps: Docker Compose + Playwright E2E Gate (AC1-AC5)" -Body $t5Body -Labels @("ci", "phase-1-flow", "needs-verification", "size:S")

Write-Host "4. Creating Phase 2 Backlog Issue..."
$t7Body = @"
**Blocked by:** none
**Estimate:** build 6h · wait Sprint 2 → Iteration 2

## Scope (Phase 2 — Optimize / Expand)
- Form gửi tin nhắn liên hệ trực tiếp + endpoint tiếp nhận (Q1).
- Mục Dự án tiêu biểu của Team (Q3).
- Cân nhắc Admin CRUD nếu dữ liệu thay đổi thường xuyên.
"@
$t7 = New-SdclIssue -Title "[Phase 2] Form liên hệ trực tiếp & Dự án tiêu biểu của Team" -Body $t7Body -Labels @("feature-request", "phase-2-optimize", "size:L")

Write-Host "5. Creating Sprint Umbrella Issue..."
$u1Body = @"
## Goal
Người dùng truy cập website team, xem được tổng quan team, lọc và xem chi tiết hồ sơ 4 thành viên (`PM`, `BA`, `FE`, `BE`) lấy động từ Backend API trên cả Desktop và Mobile (`375px`).

## Phase 1 — make the flow work (Iteration: 2026-11-29 -> 2026-12-12)
- [ ] #$($t1.Number) Chốt PRD (Q1-Q5) & Contract Schema (BA / PM)
- [ ] #$($t2.Number) BE: Implement /api/members & /api/members/:id (blocked by #$($t1.Number))
- [ ] #$($t3.Number) FE: Hero, Team Grid, Filter & API States (blocked by #$($t1.Number))
- [ ] #$($t4.Number) FE: Member Detail & Responsive 375px (blocked by #$($t3.Number))
- [ ] #$($t5.Number) QA/DevOps: Docker Compose + Playwright E2E Gate (blocked by #$($t2.Number), #$($t4.Number))

## Phase 2 — optimize (Iteration 2: 2026-12-13+)
- [ ] #$($t7.Number) Form liên hệ trực tiếp & Dự án tiêu biểu của Team

## Critical path
#$($t1.Number) → {#$($t2.Number) || #$($t3.Number)} → #$($t4.Number) → #$($t5.Number)

## Verification
**Release verification:** #$($t6.Number) — các item `needs-verification` (#$($t3.Number), #$($t4.Number), #$($t5.Number)) được kiểm thử gom 1 lần sau release.

## Timetable (forecast as of 2026-11-30, uncalibrated)
Sprint start 2026-11-30 · target ship 2026-12-10 · confidence P50 2026-12-08 / P80 2026-12-11

| # | Feature | Size | Starts | Ships (P50/P80) | Waiting on |
|---|---|---|---|---|---|
| #$($t1.Number) | PRD & Contract Schema | S | 2026-11-30 | waiting Q1-Q5 | Q1-Q5 |
| #$($t2.Number) | BE Members API | M | after #$($t1.Number) | 12-03 / 12-05 | #$($t1.Number) |
| #$($t3.Number) | FE Grid & Filter | M | after #$($t1.Number) | 12-04 / 12-06 | #$($t1.Number) |
| #$($t4.Number) | FE Detail & Responsive | M | after #$($t3.Number) | 12-06 / 12-08 | #$($t3.Number) |
| #$($t5.Number) | Docker + E2E Gate | S | after #$($t2.Number), #$($t4.Number) | 12-08 / 12-11 | #$($t2.Number), #$($t4.Number) |

## Open questions — answered before unattended cycle
| Issue | Question | Default if unanswered | Decides | Status |
|---|---|---|---|---|
| #$($t1.Number) | Q1: Form liên hệ trực tiếp hay chỉ link Email/LinkedIn/GitHub? | Chỉ link Email/LinkedIn/GitHub | Product | ❓ open |
| #$($t1.Number) | Q2: Lưu dữ liệu 4 thành viên MVP bằng seed JSON/SQLite hay Admin CMS? | Seed JSON/SQLite | Architect/BE | ❓ open |
| #$($t1.Number) | Q3: Có đưa mục Dự án tiêu biểu của Team vào MVP không? | Không (hoãn sang P1) | Product/PM | ❓ open |
| #$($t1.Number) | Q4: Chi tiết thành viên mở Modal/Drawer hay trang `/members/:id`? | Modal/Drawer (giữ filter) | BA/FE | ❓ open |
| #$($t1.Number) | Q5: CTA ở Hero trỏ tới `#team-members` hay khu vực liên hệ? | Cuộn xuống `#team-members` | BA/FE | ❓ open |

## Cadence
- WIP limit trên Project #4 (`Current iteration`): tối đa **3** card ở `Todo`, **5** card ở `In progress`.
- Definition of done: Core journey hoạt động end-to-end, có `e2e/E2E-REPORT.md` kèm screenshots.
"@
$u1 = New-SdclIssue -Title "Sprint 2026-W49: Ship Team Intro Website MVP" -Body $u1Body -Labels @("epic", "sprint")

Write-Host "6. Back-linking **Sprint:** #$($u1.Number) onto child issues and updating verification ticket #$($t6.Number)..."
foreach ($child in @($t1, $t2, $t3, $t4, $t5)) {
    $currentBody = gh issue view $child.Number --repo $Repo --json body -q .body
    $newBody = "**Sprint:** #$($u1.Number)`n" + $currentBody
    $tmp = New-TemporaryFile
    Set-Content -Path $tmp -Value $newBody -Encoding UTF8
    gh issue edit $child.Number --repo $Repo --body-file $tmp | Out-Null
    Remove-Item $tmp
}

$t6UpdatedBody = @"
## Release
**Since:** _initial_ · **Tag:** _not cut_ · **Tag commit:** _none yet_
**Deployed to dev:** _not yet_
**Deployed to prod:** _n/a_
**Post-release verification:** _not started_

## Verification rows
Every item that needs a check against a deployed environment and ships with this release. Nothing here blocks a merge or the cut; everything here is verified in one batched pass on the released version.

| Source | Sprint | Verify | Expected | Env / version | Status | Verified on |
|---|---|---|---|---|---|---|
| #$($t3.Number) | #$($u1.Number) | Mở `/`, test CTA, filter `All/PM/BA/FE/BE`, ngắt API test Error+Retry | Đủ 4 thẻ, filter chuẩn, không vỡ layout | dev · needs merge | ⏳ awaiting deploy | |
| #$($t4.Number) | #$($u1.Number) | Mở chi tiết 1 thành viên trên `1280x800` & `375x812`, nhấn `Escape` | Đủ kinh nghiệm/dự án/links, đóng mượt, 1 cột ở 375px | dev · needs merge | ⏳ awaiting deploy | |
| #$($t5.Number) | #$($u1.Number) | Chạy Playwright E2E suite trên bản deploy | 100% pass + `e2e/E2E-REPORT.md` | dev · needs merge | ⏳ awaiting deploy | |

Status legend: ⏳ awaiting deploy · 🔍 ready to verify · ✅ verified on `<commit>` · ❌ failed (defect #N) · ⚠️ not verified · ⏭ waived
"@
$tmpT6 = New-TemporaryFile
Set-Content -Path $tmpT6 -Value $t6UpdatedBody -Encoding UTF8
gh issue edit $t6.Number --repo $Repo --body-file $tmpT6 | Out-Null
Remove-Item $tmpT6

Write-Host "Done! Umbrella #$($u1.Number) and Verification Ticket #$($t6.Number) created and added to Project #$ProjectNumber."
