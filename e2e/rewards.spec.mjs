import { test, expect } from "./fixtures.mjs";

test("cashback: can't redeem more than available; Max redeems it all", async ({ page }) => {
  await page.goto("/rewards/cashback");
  await page.getByLabel("Amount").fill("999999");
  await expect(page.getByText(/You have \$[\d,.]+ to redeem/)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Redeem/ })).toBeDisabled();
  await page.getByRole("button", { name: "Max" }).click();
  await page.getByRole("button", { name: /^Redeem \$/ }).click();
  await expect(page.getByText(/redeemed$/)).toBeVisible();
  await expect(page.getByText("$0.00 available")).toBeVisible();
});

test("refer: link can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/rewards/refer");
  await expect(page.getByText("https://bizzmoney.app/r/apex-growth")).toBeVisible();
  await page.getByRole("button", { name: "LinkedIn" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("https://bizzmoney.app/r/apex-growth");
  await expect(page.getByRole("table", { name: "Referrals" })).toBeVisible();
});
