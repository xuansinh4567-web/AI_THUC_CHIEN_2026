<#
.SYNOPSIS
  Bootstrap labels, Sprint 1 issues (per open-sdlc-skills), and link + populate fields in GitHub Project #4 (AI_THUC_CHIEN).

.DESCRIPTION
  Prerequisites:
    1. GitHub CLI (`gh`) installed: https://cli.github.com/
    2. Authenticated with project + repo scopes:
       gh auth login -s project,repo
#>

$ErrorActionPreference = "Stop"

$Repo = "xuansinh4567-web/AI_THUC_CHIEN_2026"
$ProjectOwner = "xuansinh4567-web"
$ProjectNumber = 4
$ProjectId = "PVT_kwHOE4SPvs4Bt0Gm"

# Project #4 Field & Option IDs
$Fields = @{
    Status    = "PVTSSF_lAHOE4SPvs4Bt0Gmzhr7pTo"
    Priority  = "PVTSSF_lAHOE4SPvs4Bt0Gmzhr7pgY"
    Size      = "PVTSSF_lAHOE4SPvs4Bt0Gmzhr7pgc"
    Estimate  = "PVTF_lAHOE4SPvs4Bt0Gmzhr7pgg"
    Iteration = "PVTIF_lAHOE4SPvs4Bt0Gmzhr7pgk"
    StartDate = "PVTF_lAHOE4SPvs4Bt0Gmzhr7pgo"
    TargetDate= "PVTF_lAHOE4SPvs4Bt0Gmzhr7pgs"
}

$StatusOpt = @{
    Todo       = "f75ad846"
    InProgress = "47fc9ee4"
    Done       = "98236657"
}

$PriorityOpt = @{
    P0 = "c57cb3fa"
    P1 = "0608ed09"
    P2 = "0ba85b57"
}

$SizeOpt = @{
    XS = "2d6fea0f"
    S  = "554431f3"
    M  = "6e23b3fa"
    L  = "ba138984"
    XL = "ed3f9683"
}

$IterationOpt = @{
    Iter1 = "c991ea27" # 2026-11-29 -> 2026-12-12
    Iter2 = "47b384b3" # 2026-12-13 -> 2026-12-26
}

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}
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
    gh label create $l.Name --repo $Repo -c $l.Color -d $l.Desc --force | Out-Null
}

function Get-ProjectItemId {
    param([string]$IssueUrl)
    $list = gh project item-list $ProjectNumber --owner $ProjectOwner --format json | ConvertFrom-Json
    $match = $list.items | Where-Object { $_.content.url -eq $IssueUrl } | Select-Object -First 1
    if ($match) { return $match.id }
    return $null
}

function New-SdlcIssue {
    param(
        [string]$Title,
        [string]$Body,
        [string[]]$Labels,
        [string]$StatusId = "",
        [string]$PriorityId = "",
        [string]$SizeId = "",
        [double]$Estimate = 0,
        [string]$IterationId = "",
        [string]$StartDate = "",
        [string]$TargetDate = ""
    )

    $tmp = New-TemporaryFile
    Set-Content -Path $tmp -Value $Body -Encoding UTF8
    $labelArg = $Labels -join ","
    $url = (gh issue create --repo $Repo --title $Title --body-file $tmp --label $labelArg).Trim()
    Remove-Item $tmp

    $number = ($url -split "/")[-1]
    Write-Host "  Created #$number : $Title"

    $itemId = $null
    try {
        $raw = gh project item-add $ProjectNumber --owner $ProjectOwner --url $url --format json 2>$null
        if ($raw) { $itemId = ($raw | ConvertFrom-Json).id }
    } catch {}
    if (-not $itemId) {
        $itemId = Get-ProjectItemId -IssueUrl $url
    }
    if (-not $itemId) {
        Write-Warning "Could not resolve Project item ID for #$number ($url)"
        return @{ Number = $number; Url = $url; ItemId = $null }
    }

    if ($StatusId) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Status --single-select-option-id $StatusId | Out-Null
    } else {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Status --clear | Out-Null
    }
    if ($PriorityId) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Priority --single-select-option-id $PriorityId | Out-Null
    }
    if ($SizeId) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Size --single-select-option-id $SizeId | Out-Null
    }
    if ($Estimate -gt 0) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Estimate --number $Estimate | Out-Null
    }
    if ($IterationId) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.Iteration --iteration-id $IterationId | Out-Null
    }
    if ($StartDate) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.StartDate --date $StartDate | Out-Null
    }
    if ($TargetDate) {
        gh project item-edit --id $itemId --project-id $ProjectId --field-id $Fields.TargetDate --date $TargetDate | Out-Null
    }

    return @{ Number = $number; Url = $url; ItemId = $itemId }
}

Write-Host "2. Creating Release Verification Ticket..."
$t6Body = @'
## Release
**Since:** _initial_ · **Tag:** _not cut_ · **Tag commit:** _none yet_
**Deployed to dev:** _not yet_
**Deployed to prod:** _n/a_
**Post-release verification:** _not started_

## Verification rows
Every item that needs a check against a deployed environment and ships with this release. Nothing here blocks a merge or the cut; everything here is verified in one batched pass on the released version.

| Source | Sprint | Verify | Expected | Env / version | Status | Verified on |
|---|---|---|---|---|---|---|
| (updating after child issues created) | | | | | | |

Status legend: ⏳ awaiting deploy · 🔍 ready to verify · ✅ verified on `<commit>` · ❌ failed (defect #N) · ⚠️ not verified · ⏭ waived
'@
$t6 = New-SdlcIssue -Title "Release verification: next release (v0.1.0)" -Body $t6Body -Labels @("epic", "release") -PriorityId $PriorityOpt.P0

Write-Host "3. Creating Phase 1 Child Issues (respecting Current iteration Todo WIP=3)..."
$t1Body = @'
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
'@
$t1 = New-SdlcIssue -Title "Chốt PRD (Q1-Q5) & Contract Schema cho Team API" -Body $t1Body -Labels @("docs", "phase-1-flow", "needs-decision", "size:S") `
    -StatusId $StatusOpt.Todo -PriorityId $PriorityOpt.P0 -SizeId $SizeOpt.S -Estimate 2 -IterationId $IterationOpt.Iter1 -StartDate "2026-11-30" -TargetDate "2026-12-01"

$t2Body = @'
**Blocked by:** #__T1__
**Estimate:** build 3h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-03 / P80 2026-12-05
**Waiting on:** #__T1__

## Scope
Xây dựng Backend API (`apps/api`) đọc dữ liệu 4 thành viên (`PM`, `BA`, `FE`, `BE`) từ seed store, validate input/output qua `packages/contract`.

## Acceptance Criteria
- [ ] `GET /api/health` trả về `200 { status: "ok" }`.
- [ ] `GET /api/members` trả đủ 4 thành viên (`PM`, `BA`, `FE`, `BE`); hỗ trợ query `?role=ALL|PM|BA|FE|BE`, trả `400` nếu `role` không hợp lệ.
- [ ] `GET /api/members/:id` trả về `MemberDetail` (`200`) hoặc `404` nếu không tồn tại.
- [ ] Unit tests + HTTP contract tests + `tsc --noEmit` xanh.
'@ -replace '__T1__', $t1.Number
$t2 = New-SdlcIssue -Title "BE: Implement /api/members & /api/members/:id với seed 4 thành viên" -Body $t2Body -Labels @("feature-request", "product", "phase-1-flow", "size:M") `
    -StatusId $StatusOpt.Todo -PriorityId $PriorityOpt.P0 -SizeId $SizeOpt.M -Estimate 4 -IterationId $IterationOpt.Iter1 -TargetDate "2026-12-05"

$t3Body = @'
**Blocked by:** #__T1__
**Estimate:** build 3h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-04 / P80 2026-12-06
**Waiting on:** #__T1__

## Scope
Dựng giao diện trang chủ (`apps/web`): Hero Section + nút CTA, lưới 4 thẻ thành viên lấy động từ Backend API, bộ lọc vai trò `All / PM / BA / FE / BE`, và đầy đủ trạng thái `loading / empty / success / error`.

## Acceptance Criteria
- [ ] Hero hiển thị tên team, slogan, mô tả ngắn và CTA cuộn xuống `#team-members` (AC1).
- [ ] Hiển thị 4 thẻ (`PM`, `BA`, `FE`, `BE`) với ảnh đại diện, họ tên, vai trò, bio ngắn, tags kỹ năng (AC2).
- [ ] Bộ lọc `All`, `PM`, `BA`, `FE`, `BE` lọc đúng danh sách (AC3).
- [ ] Có skeleton loading, empty state, và thông báo lỗi thân thiện kèm nút Retry khi API lỗi (AC4).
- [ ] Component tests (Vitest + Testing Library) pass cho cả 4 trạng thái.

**Verify on dev:** Mở `/` → xác nhận Hero CTA cuộn tới `#team-members`, lọc từng vai trò `PM/BA/FE/BE`, và test ngắt API để kiểm tra Error state + Retry.
'@ -replace '__T1__', $t1.Number
$t3 = New-SdlcIssue -Title "FE: Hero Section, Team Grid 4 thành viên, Role Filter & API States" -Body $t3Body -Labels @("feature-request", "product", "phase-1-flow", "needs-verification", "size:M") `
    -StatusId $StatusOpt.Todo -PriorityId $PriorityOpt.P0 -SizeId $SizeOpt.M -Estimate 4 -IterationId $IterationOpt.Iter1 -TargetDate "2026-12-06"

$t4Body = @'
**Blocked by:** #__T3__
**Estimate:** build 2h · CI+review 2h · deploy+verify wait 1d → P50 2026-12-06 / P80 2026-12-08
**Waiting on:** #__T3__

## Scope
Hoàn thiện luồng xem chi tiết thành viên (kinh nghiệm, dự án tiêu biểu, link liên hệ) và kiểm tra responsive trên Desktop và Mobile `375px`.

## Acceptance Criteria
- [ ] Nhấn vào thẻ thành viên / nút "Xem chi tiết" hiển thị đầy đủ kinh nghiệm, dự án tiêu biểu, link Email/LinkedIn/GitHub (AC2).
- [ ] Đóng được chi tiết bằng nút đóng hoặc phím `Escape`, giữ nguyên trạng thái bộ lọc hiện tại.
- [ ] Responsive chuẩn: Desktop 2/4 cột (`>=1024px` 4 cột), Mobile `375px` 1 cột không tràn ngang (AC5).

**Verify on dev:** Kiểm tra trên viewport `1280x800` và `375x812`: mở chi tiết 1 thành viên, xác nhận đầy đủ thông tin + link liên hệ, đóng bằng `Escape`.
'@ -replace '__T3__', $t3.Number
$t4 = New-SdlcIssue -Title "FE: Member Detail view & Responsive Desktop/Mobile (375px)" -Body $t4Body -Labels @("feature-request", "product", "phase-1-flow", "needs-verification", "size:M") `
    -PriorityId $PriorityOpt.P0 -SizeId $SizeOpt.M -Estimate 3 -IterationId $IterationOpt.Iter1 -TargetDate "2026-12-08"

$t5Body = @'
**Blocked by:** #__T2__, #__T4__
**Estimate:** build 2h · CI+review 1h · deploy+verify wait 1d → P50 2026-12-08 / P80 2026-12-11
**Waiting on:** #__T2__, #__T4__

## Scope
Đóng gói Docker Compose (`web` + `api`), viết Playwright E2E test cho toàn bộ MVP happy-path (`AC1`-`AC5`) và xuất `e2e/E2E-REPORT.md` kèm screenshots.

## Acceptance Criteria
- [ ] `docker compose up` khởi động được cả `web` và `api` với `/api/health` trả `200`.
- [ ] Playwright E2E pass trên Desktop & Mobile (`375px`) không lỗi console.
- [ ] Có `e2e/E2E-REPORT.md` và ảnh chụp từng bước.

**Verify on dev:** Chạy E2E suite trên URL triển khai và đối chiếu với release ticket #__T6__.
'@ -replace '__T2__', $t2.Number -replace '__T4__', $t4.Number -replace '__T6__', $t6.Number
$t5 = New-SdlcIssue -Title "QA/DevOps: Docker Compose + Playwright E2E Gate (AC1-AC5)" -Body $t5Body -Labels @("ci", "phase-1-flow", "needs-verification", "size:S") `
    -PriorityId $PriorityOpt.P0 -SizeId $SizeOpt.S -Estimate 2 -IterationId $IterationOpt.Iter1 -TargetDate "2026-12-11"

Write-Host "4. Creating Phase 2 Backlog Issue..."
$t7Body = @'
**Blocked by:** none
**Estimate:** build 6h · wait Sprint 2 → Iteration 2

## Scope (Phase 2 — Optimize / Expand)
- Form gửi tin nhắn liên hệ trực tiếp + endpoint tiếp nhận (Q1).
- Mục Dự án tiêu biểu của Team (Q3).
- Cân nhắc Admin CRUD nếu dữ liệu thay đổi thường xuyên.
'@
$t7 = New-SdlcIssue -Title "[Phase 2] Form liên hệ trực tiếp & Dự án tiêu biểu của Team" -Body $t7Body -Labels @("feature-request", "phase-2-optimize", "size:L") `
    -PriorityId $PriorityOpt.P1 -SizeId $SizeOpt.L -Estimate 8 -IterationId $IterationOpt.Iter2 -StartDate "2026-12-13" -TargetDate "2026-12-20"

Write-Host "5. Creating Sprint Umbrella Issue..."
$u1Body = (@'
## Goal
Người dùng truy cập website team, xem được tổng quan team, lọc và xem chi tiết hồ sơ 4 thành viên (`PM`, `BA`, `FE`, `BE`) lấy động từ Backend API trên cả Desktop và Mobile (`375px`).

## Phase 1 — make the flow work (Iteration: 2026-11-29 -> 2026-12-12)
- [ ] #__T1__ Chốt PRD (Q1-Q5) & Contract Schema (BA / PM)
- [ ] #__T2__ BE: Implement /api/members & /api/members/:id (blocked by #__T1__)
- [ ] #__T3__ FE: Hero, Team Grid, Filter & API States (blocked by #__T1__)
- [ ] #__T4__ FE: Member Detail & Responsive 375px (blocked by #__T3__)
- [ ] #__T5__ QA/DevOps: Docker Compose + Playwright E2E Gate (blocked by #__T2__, #__T4__)

## Phase 2 — optimize (Iteration 2: 2026-12-13+)
- [ ] #__T7__ Form liên hệ trực tiếp & Dự án tiêu biểu của Team

## Critical path
#__T1__ → {#__T2__ || #__T3__} → #__T4__ → #__T5__

## Verification
**Release verification:** #__T6__ — các item `needs-verification` (#__T3__, #__T4__, #__T5__) được kiểm thử gom 1 lần sau release.

## Timetable (forecast as of 2026-11-30, uncalibrated)
Sprint start 2026-11-30 · target ship 2026-12-11 · confidence P50 2026-12-08 / P80 2026-12-11

| # | Feature | Size | Starts | Ships (P50/P80) | Waiting on |
|---|---|---|---|---|---|
| #__T1__ | PRD & Contract Schema | S | 2026-11-30 | waiting Q1-Q5 | Q1-Q5 |
| #__T2__ | BE Members API | M | after #__T1__ | 12-03 / 12-05 | #__T1__ |
| #__T3__ | FE Grid & Filter | M | after #__T1__ | 12-04 / 12-06 | #__T1__ |
| #__T4__ | FE Detail & Responsive | M | after #__T3__ | 12-06 / 12-08 | #__T3__ |
| #__T5__ | Docker + E2E Gate | S | after #__T2__, #__T4__ | 12-08 / 12-11 | #__T2__, #__T4__ |

## Open questions — answered before unattended cycle
| Issue | Question | Default if unanswered | Decides | Status |
|---|---|---|---|---|
| #__T1__ | Q1: Form liên hệ trực tiếp hay chỉ link Email/LinkedIn/GitHub? | Chỉ link Email/LinkedIn/GitHub | Product | ❓ open |
| #__T1__ | Q2: Lưu dữ liệu 4 thành viên MVP bằng seed JSON/SQLite hay Admin CMS? | Seed JSON/SQLite | Architect/BE | ❓ open |
| #__T1__ | Q3: Có đưa mục Dự án tiêu biểu của Team vào MVP không? | Không (hoãn sang P1) | Product/PM | ❓ open |
| #__T1__ | Q4: Chi tiết thành viên mở Modal/Drawer hay trang `/members/:id`? | Modal/Drawer (giữ filter) | BA/FE | ❓ open |
| #__T1__ | Q5: CTA ở Hero trỏ tới `#team-members` hay khu vực liên hệ? | Cuộn xuống `#team-members` | BA/FE | ❓ open |

## Cadence
- WIP limit trên Project #4 (`Current iteration`): tối đa **3** card ở `Todo`, **5** card ở `In progress`.
- Definition of done: Core journey hoạt động end-to-end, có `e2e/E2E-REPORT.md` kèm screenshots.
'@) -replace '__T1__', $t1.Number -replace '__T2__', $t2.Number -replace '__T3__', $t3.Number -replace '__T4__', $t4.Number -replace '__T5__', $t5.Number -replace '__T6__', $t6.Number -replace '__T7__', $t7.Number

$u1 = New-SdlcIssue -Title "Sprint 2026-W49: Ship Team Intro Website MVP" -Body $u1Body -Labels @("epic", "sprint") `
    -PriorityId $PriorityOpt.P0 -StartDate "2026-11-30" -TargetDate "2026-12-11"

Write-Host "6. Back-linking **Sprint:** #$($u1.Number) onto child issues and updating verification ticket #$($t6.Number)..."
foreach ($child in @($t1, $t2, $t3, $t4, $t5)) {
    $currentBody = gh issue view $child.Number --repo $Repo --json body -q .body
    $newBody = "**Sprint:** #$($u1.Number)`n" + $currentBody
    $tmp = New-TemporaryFile
    Set-Content -Path $tmp -Value $newBody -Encoding UTF8
    gh issue edit $child.Number --repo $Repo --body-file $tmp | Out-Null
    Remove-Item $tmp
}

$t6UpdatedBody = (@'
## Release
**Since:** _initial_ · **Tag:** _not cut_ · **Tag commit:** _none yet_
**Deployed to dev:** _not yet_
**Deployed to prod:** _n/a_
**Post-release verification:** _not started_

## Verification rows
Every item that needs a check against a deployed environment and ships with this release. Nothing here blocks a merge or the cut; everything here is verified in one batched pass on the released version.

| Source | Sprint | Verify | Expected | Env / version | Status | Verified on |
|---|---|---|---|---|---|---|
| #__T3__ | #__U1__ | Mở `/`, test CTA, filter `All/PM/BA/FE/BE`, ngắt API test Error+Retry | Đủ 4 thẻ, filter chuẩn, không vỡ layout | dev · needs merge | ⏳ awaiting deploy | |
| #__T4__ | #__U1__ | Mở chi tiết 1 thành viên trên `1280x800` & `375x812`, nhấn `Escape` | Đủ kinh nghiệm/dự án/links, đóng mượt, 1 cột ở 375px | dev · needs merge | ⏳ awaiting deploy | |
| #__T5__ | #__U1__ | Chạy Playwright E2E suite trên bản deploy | 100% pass + `e2e/E2E-REPORT.md` | dev · needs merge | ⏳ awaiting deploy | |

Status legend: ⏳ awaiting deploy · 🔍 ready to verify · ✅ verified on `<commit>` · ❌ failed (defect #N) · ⚠️ not verified · ⏭ waived
'@) -replace '__T3__', $t3.Number -replace '__T4__', $t4.Number -replace '__T5__', $t5.Number -replace '__U1__', $u1.Number
$tmpT6 = New-TemporaryFile
Set-Content -Path $tmpT6 -Value $t6UpdatedBody -Encoding UTF8
gh issue edit $t6.Number --repo $Repo --body-file $tmpT6 | Out-Null
Remove-Item $tmpT6

Write-Host "Done! Umbrella #$($u1.Number) and Verification Ticket #$($t6.Number) created and added to Project #$ProjectNumber."
