import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { TEAM_CONTACT_EMAIL } from "@team-web/contract";

const runId = process.env.E2E_RUN_ID || "latest";
const screenshotRoot = path.resolve(process.cwd(), "e2e", "screenshots", runId);

async function snap(
  page: import("@playwright/test").Page,
  flow: string,
  filename: string,
): Promise<void> {
  const dir = path.join(screenshotRoot, flow);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, filename), fullPage: true });
}

test.describe("Team Website MVP Happy-Path E2E (AC1-AC5)", () => {
  test("Flow 1-3: Home -> Filter -> Detail/404 -> Admin CRUD -> Cleanup (Desktop 1280x800 & Mobile 375x812)", async ({
    page,
    request,
  }) => {
    const pageErrors: string[] = [];
    const unexpectedConsoleErrors: string[] = [];
    let expecting404 = false;
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (expecting404 && text.includes("404")) {
          return;
        }
        unexpectedConsoleErrors.push(text);
      }
    });

    // Flow 1: Home Hero, Team Grid, Role Filter & Mobile 375px
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.locator(`a[href="mailto:${TEAM_CONTACT_EMAIL}"]`).first(),
    ).toBeVisible();

    await expect(page.getByText("Nguyễn Minh Anh")).toBeVisible();
    await expect(page.getByText("Trần Thảo Vy")).toBeVisible();
    await expect(page.getByText("Lê Hoàng Nam")).toBeVisible();
    await expect(page.getByText("Mai Xuân Sinh")).toBeVisible();

    await snap(page, "home", "01-home-desktop.png");
    await page.getByRole("link", { name: /khám phá đội ngũ/i }).click();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(desktopOverflow).toBe(false);

    // Filter FE
    await page.getByRole("button", { name: /^FE$/i }).click();
    await expect(page.getByText("Lê Hoàng Nam")).toBeVisible();
    await expect(page.getByText("Nguyễn Minh Anh")).not.toBeVisible();
    await snap(page, "home", "02-filter-fe.png");

    await page.getByRole("button", { name: /^All$/i }).click();
    await expect(page.getByText("Nguyễn Minh Anh")).toBeVisible();

    // Mobile 375px check
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(mobileOverflow).toBe(false);
    await snap(page, "home", "03-home-mobile-375.png");

    // Flow 2: Member Detail Page (/members/:id), Reload, Mobile 375px, 404
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("link", { name: /xem chi tiết mai xuân sinh/i }).click();
    await expect(page).toHaveURL(/\/members\/be-xuan-sinh$/);
    await expect(page.getByRole("heading", { name: "Mai Xuân Sinh", exact: true })).toBeVisible();
    await snap(page, "member-detail", "01-detail-desktop.png");

    await page.reload();
    await expect(page.getByRole("heading", { name: "Mai Xuân Sinh", exact: true })).toBeVisible();

    await page.setViewportSize({ width: 375, height: 812 });
    const detailMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(detailMobileOverflow).toBe(false);
    await snap(page, "member-detail", "02-detail-mobile-375.png");

    await page.setViewportSize({ width: 1280, height: 800 });
    expecting404 = true;
    await page.goto("/members/khong-ton-tai");
    await expect(page.getByTestId("member-not-found")).toBeVisible();
    expecting404 = false;
    await snap(page, "member-detail", "03-detail-404.png");
    await page.getByRole("link", { name: /quay lại danh sách/i }).click();
    await expect(page).toHaveURL(/\/$/);

    // Flow 3: Admin CMS (/admin) CRUD + Cleanup
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: /admin cms/i })).toBeVisible();
    await expect(page.getByText("Nguyễn Minh Anh")).toBeVisible();
    await snap(page, "admin-crud", "01-admin-list.png");

    // Create synthetic member
    await page.getByRole("button", { name: /thêm thành viên/i }).click();
    await page.getByLabel(/họ và tên/i).fill("Trần Kiểm Thử E2E");
    await page.getByLabel(/^vai trò \*/i).selectOption("FE");
    await page
      .getByLabel(/giới thiệu ngắn/i)
      .fill("Thành viên kiểm thử tự động luồng Admin CMS E2E.");
    await page.getByLabel(/kỹ năng/i).fill("Playwright, TypeScript");
    await page.getByLabel(/kinh nghiệm/i).fill("2 năm kiểm thử tự động E2E");
    await page.getByRole("button", { name: /lưu thành viên/i }).click();

    await expect(page.getByRole("link", { name: "Trần Kiểm Thử E2E" })).toBeVisible();
    await snap(page, "admin-crud", "02-admin-created.png");

    // Verify new member appears on Home
    await page.goto("/");
    await expect(page.getByText("Trần Kiểm Thử E2E")).toBeVisible();
    await snap(page, "admin-crud", "03-home-with-created.png");

    // Edit member in Admin
    await page.goto("/admin");
    await page.getByRole("button", { name: /sửa trần kiểm thử e2e/i }).click();
    await page.getByLabel(/họ và tên/i).fill("Trần Kiểm Thử Updated");
    await page.getByRole("button", { name: /cập nhật thành viên/i }).click();
    await expect(page.getByRole("link", { name: "Trần Kiểm Thử Updated" })).toBeVisible();
    await snap(page, "admin-crud", "04-admin-edited.png");

    // Delete member in Admin (cleanup)
    await page.getByRole("button", { name: /xóa trần kiểm thử updated/i }).click();
    await page.getByRole("button", { name: /xác nhận xóa/i }).click();
    await expect(page.getByRole("link", { name: "Trần Kiểm Thử Updated" })).not.toBeVisible();
    await snap(page, "admin-crud", "05-admin-cleanup-deleted.png");

    // Verify deleted via API 404
    const checkDeleted = await request.get("/api/members/fe-tran-kiem-thu-e2e");
    expect(checkDeleted.status()).toBe(404);

    expect(pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors).toEqual([]);
  });
});
