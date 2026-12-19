import { test, expect, iphone } from "./fixtures.mjs";

const table = (page) => page.getByRole("table", { name: "Client credit" });
const row = (page, name) => table(page).getByRole("row").filter({ hasText: name });

test("client: BizzScore tab, then ask for a higher limit", async ({ page }) => {
  await page.goto("/client/credit");
  await expect(page.getByRole("heading", { name: "Your BizzScore" })).toBeVisible();
  await page.getByRole("tab", { name: "Credit" }).click();
  await expect(page.getByRole("meter", { name: "Credit used" })).toBeVisible();

  await page.getByRole("button", { name: "Ask for a higher limit" }).click();
  const dialog = page.getByRole("dialog", { name: "Ask for a higher limit" });
  await dialog.getByRole("button", { name: "Send request" }).click();
  await expect(dialog.getByText("Tell your agency what it's for")).toBeVisible();
  await dialog.getByLabel("New limit").fill("25000");
  await dialog.getByLabel("What it's for").fill("Holiday campaigns on Meta");
  await dialog.getByRole("button", { name: "Send request" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Request sent")).toBeVisible();
});

test("agency: review a suggested limit; small ones are auto-approved", async ({ page }) => {
  await page.goto("/credit");
  await expect(row(page, "Aura Living Deco")).toContainText("Auto-approved");
  await row(page, "Northwind Outdoor")
    .getByRole("button", { name: /Review \$18,500 limit/ })
    .click();
  const dialog = page.getByRole("dialog", { name: "Set credit limit for Northwind Outdoor" });
  await dialog.getByRole("button", { name: "Save limit" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Northwind Outdoor: limit $18,500")).toBeVisible();
  await expect(row(page, "Northwind Outdoor").getByRole("button", { name: /Review/ })).toHaveCount(0);
});

test("agency: a limit can't go below what's used", async ({ page }) => {
  await page.goto("/credit");
  await page.getByRole("button", { name: "Credit actions for Veloce Racing Gear" }).click();
  await page.getByRole("menuitem", { name: /Review suggested/ }).click();
  const dialog = page.getByRole("dialog", { name: "Set credit limit for Veloce Racing Gear" });
  await dialog.getByLabel("New limit").fill("1000");
  await expect(dialog.getByText("Can't go below what's already used ($12,400.00)")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Save limit" })).toBeDisabled();
});

test("agency: raising the minimum score changes suggestions after saving", async ({ page }) => {
  await page.goto("/credit");
  await page.getByRole("radio", { name: "750 · Excellent" }).click();
  await page.getByRole("button", { name: "Save rules" }).click();
  await expect(page.getByText("Credit rules saved")).toBeVisible();
  await expect(row(page, "Northwind Outdoor")).toContainText("Below minimum");
  await expect(row(page, "Veloce Racing Gear")).not.toContainText("Below minimum");
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("credit pages fit a phone", async ({ page }) => {
    for (const path of ["/credit", "/client/credit"]) {
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
});
