import { test, expect } from "./fixtures.mjs";

const rootVar = (page, name) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

test("settings tabs are links with their own URLs", async ({ page }) => {
  await page.goto("/settings");
  const tabs = page.getByRole("navigation", { name: "Settings sections" });
  await expect(tabs.getByRole("link", { name: "General" })).toHaveAttribute("aria-current", "page");
  await tabs.getByRole("link", { name: "Security" }).click();
  await page.waitForURL("**/settings/security");
  await expect(tabs.getByRole("link", { name: "Security" })).toHaveAttribute("aria-current", "page");
});

test("profile: Save is enabled only after a change", async ({ page }) => {
  await page.goto("/settings");
  const save = page.getByRole("button", { name: "Save changes" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Job title").fill("CEO");
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByText("Profile saved")).toBeVisible();
  await expect(save).toBeDisabled();
});

test("password: mismatch and reuse are caught", async ({ page }) => {
  await page.goto("/settings/security");
  await page.getByLabel("Current password").fill("Demo#2026pass");
  await page.getByLabel("New password", { exact: true }).fill("Demo#2026pass");
  await page.getByLabel("Confirm new password").fill("Other#2026pass");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Choose a password you haven't used here")).toBeVisible();
  await expect(page.getByText("Passwords don't match")).toBeVisible();
});

test("branding: low contrast blocks Save; a preset saves and applies app-wide", async ({ page }) => {
  await page.goto("/settings/branding");
  const save = page.getByRole("button", { name: "Save changes" });
  await expect(save).toBeDisabled();

  await page.getByLabel("Muted text", { exact: true }).fill("#3a3f55");
  await expect(page.getByText("Text would be hard to read.")).toBeVisible();
  await expect(save).toBeDisabled();

  await page.getByLabel("Muted text", { exact: true }).fill("#12");
  await expect(page.getByText("Use a 6-digit hex color")).toBeVisible();

  await page.getByRole("button", { name: "Violet" }).click();
  await expect(page.getByText("All text meets WCAG AA contrast")).toBeVisible();
  await save.click();
  await expect(page.getByText("Branding saved")).toBeVisible();
  expect(await rootVar(page, "--brand")).toBe("#7048e8");

  // survives a reload and applies before React (ThemeScript)
  await page.goto("/dashboard");
  expect(await rootVar(page, "--brand")).toBe("#7048e8");

  await page.goto("/settings/branding");
  await page.getByRole("button", { name: "Reset to default" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  expect(await rootVar(page, "--brand")).toBe("#0075ff");
});

test("branding: uploaded logo replaces the sidebar brand", async ({ page }) => {
  await page.goto("/settings/branding");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32"><rect width="120" height="32" fill="#fff"/></svg>';
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({ name: "logo.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  await expect(page.getByRole("img", { name: "Logo on dark preview" })).toBeVisible();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("img", { name: "Workspace logo" }).first()).toBeVisible();
});
