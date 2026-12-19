import { test, expect, panel } from "./fixtures.mjs";

// Walsh Media Lab (src/mock/store.js): $30,500 available, $2,400 on the way.
test.use({ as: "wallet", permissions: ["clipboard-read", "clipboard-write"] });

test("balances come from the ledger", async ({ page }) => {
  await page.goto("/wallet");
  await expect(page.getByText("$30,500.00").first()).toBeVisible();
  const hero = page.locator("section", { has: page.getByRole("heading", { name: "Available balance" }) });
  await expect(hero.getByText("$2,400.00")).toBeVisible(); // pending inflow
  await expect(hero.getByText("$32,900.00")).toBeVisible(); // net assets
  await expect(hero.getByText("Clearing in 1–2 business days")).toBeVisible();
  await expect(hero.getByText("+22.0% this week")).toBeVisible(); // $25,000 → $30,500
  await expect(hero.getByText("Added this quarter")).toBeVisible(); // $0 90 days ago: no %
});

test("account details: routing copies; the number stays masked", async ({ page }) => {
  await page.goto("/wallet");
  const details = panel(page, "Account details");
  await expect(details.getByText("Account open")).toBeVisible();
  await expect(details.getByText("Walsh Media Lab")).toBeVisible();
  await expect(details.getByText("•••• •••• 6789")).toBeVisible();
  await details.getByRole("button", { name: "Copy Routing number" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("110000000");
  await expect(page.getByText("Routing number copied")).toBeVisible();
});

test("activity: real flows, filters and statuses", async ({ page }) => {
  await page.goto("/wallet");
  const ledger = panel(page, "Wallet activity");
  await expect(ledger.locator("ul > li")).toHaveCount(4);
  const pending = ledger.locator("li", { hasText: "Added from bank" });
  await expect(pending.getByText("+$2,400.00")).toBeVisible();
  await expect(pending.getByText("Pending")).toBeVisible();
  await ledger.getByRole("radio", { name: "Outflows" }).click();
  await expect(ledger.locator("ul > li")).toHaveCount(1);
  await expect(ledger.getByText("Withdrawal")).toBeVisible();
  await expect(ledger.getByText("-$4,500.00")).toBeVisible();
});

test("balance trend: ranges, peak from the ledger", async ({ page }) => {
  await page.goto("/wallet");
  const trend = panel(page, "Balance trend");
  await expect(trend.getByText("$35,000.00")).toBeVisible(); // peak before the withdrawal
  await trend.getByRole("radio", { name: "7D" }).click();
  await expect(trend.getByRole("radio", { name: "7D" })).toHaveAttribute("data-state", "on");
  await expect(trend.getByRole("radio", { name: "Today" })).toHaveCount(0);
});
