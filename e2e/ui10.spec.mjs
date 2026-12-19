import { test, expect, iphone } from "./fixtures.mjs";

test("search: ⌘K, type, arrow + Enter opens a page", async ({ page }) => {
  await page.goto("/dashboard");
  await page.keyboard.press("ControlOrMeta+k");
  const box = page.getByRole("combobox", { name: "Search" });
  await box.fill("banks");
  await expect(page.getByRole("option", { name: /Wallet · Banks/ })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/wallet\/banks$/);
});

test("search: a merchant opens transactions filtered; nothing found is said", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("combobox", { name: "Search" }).fill("zzqx");
  await expect(page.getByText("Nothing found for “zzqx”.")).toBeVisible();
  await page.getByRole("combobox", { name: "Search" }).fill("meta ads");
  await page.getByRole("option", { name: /^Meta Ads\s+\d+ transactions/ }).click();
  await expect(page).toHaveURL(/\/transactions\?q=Meta/);
  await expect(page.getByPlaceholder(/Search/).first()).toHaveValue("Meta Ads");
});

test("search is scoped: admin finds agencies, client finds campaigns", async ({ page }) => {
  await page.goto("/admin");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox", { name: "Search" }).fill("klarity");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/admin\/agencies\/klarity/);

  await page.goto("/client");
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox", { name: "Search" }).fill("black friday");
  await expect(page.getByRole("option", { name: /Black Friday Early Access/ })).toBeVisible();
  await expect(page.getByRole("option", { name: /Veloce/ })).toHaveCount(0);
});

test("notifications: unread count, open one, mark all read", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Notifications, 3 unread" }).click();
  await page.getByRole("link", { name: /Card declined: Meta Ads – US/ }).click();
  await expect(page).toHaveURL(/\/cards$/);
  await page.getByRole("button", { name: "Notifications, 2 unread" }).click();
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
});

test.describe("wallet CSV", () => {
  test.use({ as: "wallet" });
  test("wallet: activity downloads as CSV", async ({ page }) => {
    await page.goto("/wallet");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download activity (CSV)" }).click();
    expect((await download).suggestedFilename()).toBe("wallet-activity.csv");
  });
});

test("transactions: view a receipt; upload a missing one", async ({ page }) => {
  await page.goto("/transactions");
  await page
    .getByRole("button", { name: /View receipt for/ })
    .first()
    .click();
  await expect(page.getByRole("dialog", { name: /^Receipt · / })).toContainText("Total");
  await page.getByRole("button", { name: "Done" }).click();

  const upload = page.getByRole("button", { name: /Upload receipt for/ }).first();
  const merchant = (await upload.getAttribute("aria-label")).replace("Upload receipt for ", "");
  await upload.click();
  const dialog = page.getByRole("dialog", { name: `Upload receipt · ${merchant}` });
  await dialog
    .locator('input[type="file"]')
    .setInputFiles({ name: "invoice.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 demo") });
  await expect(dialog.getByRole("button", { name: "Save receipt" })).toBeEnabled({ timeout: 10000 });
  await dialog.getByRole("button", { name: "Save receipt" }).click();
  await expect(page.getByText("Receipt added")).toBeVisible();
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("search and notifications work on a phone", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Search" }).click();
    await page.getByRole("combobox", { name: "Search" }).fill("wallet");
    await expect(page.getByRole("option").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /Notifications/ }).click();
    const panel = page.getByRole("dialog", { name: "Notifications" });
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });
});
