import { test, expect, panel } from "./fixtures.mjs";

test("spend chart: hover tooltip and series filter", async ({ page }) => {
  await page.goto("/dashboard");
  const chart = panel(page, "Spend overview");
  const box = await chart.locator(".recharts-surface").boundingBox();
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5);
  await expect(chart.getByText("Deposits").nth(1)).toBeVisible(); // legend + tooltip row
  await chart.getByRole("radio", { name: "Deposits" }).click();
  await expect(chart.locator(".recharts-area")).toHaveCount(1);
});

test("recent transactions: all six columns at 1440px", async ({ page }) => {
  await page.goto("/dashboard");
  const headers = panel(page, "Recent transactions").locator("thead th");
  for (const name of ["Merchant", "Card", "Date", "Category", "Amount", "Status"]) {
    await expect(headers.filter({ hasText: name })).toBeVisible();
  }
});

test("welcome card opens Add funds", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Add funds" }).click();
  await expect(page.getByRole("dialog", { name: "Add funds" })).toBeVisible();
});
