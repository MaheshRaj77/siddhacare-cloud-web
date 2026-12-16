import { expect, test } from "@playwright/test";

test("renders SiddhaCare Cloud M2 authentication shell and login route", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("SiddhaCare Cloud").first()).toBeVisible();
  await expect(page.getByText("Authentication Required")).toBeVisible();

  await page.goto("/login");
  await expect(page.getByText("Sign in to Clinic Console")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();

  await page.goto("/forbidden");
  await expect(page.getByText("403 — Access Forbidden")).toBeVisible();

  await page.goto("/ssr-status");
  await expect(page).toHaveURL(/\/login$/);
});
