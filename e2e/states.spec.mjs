import { test, expect, iphone } from "./fixtures.mjs";

async function pickState(page, label) {
  await page.getByRole("combobox", { name: "Demo state" }).click();
  await page.getByRole("option", { name: label }).click();
}

test("demo state switcher: new account, loading, error and retry", async ({ page }) => {
  await page.goto("/dashboard");
  await pickState(page, "New account");
  await expect(page.getByRole("heading", { name: /Let's set up your agency/ })).toBeVisible();
  await expect(page.getByText("1 of 5")).toBeVisible();

  // views that copy props into state must not keep the live data
  await page.goto("/wallet/banks");
  await expect(page.getByRole("list", { name: "Linked banks" }).getByRole("listitem")).toHaveCount(1);
  await page.goto("/cards");
  await expect(page.getByRole("heading", { name: "No cards yet" })).toBeVisible();
  await page.goto("/transactions");
  await expect(page.getByRole("heading", { name: "No transactions yet" })).toBeVisible();

  await pickState(page, "Loading");
  await expect(page.getByRole("status").filter({ hasText: "Loading…" })).toBeAttached();

  await pickState(page, "Error");
  await expect(page.getByRole("heading", { name: "Transactions didn't load" })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("table")).toBeVisible();
});

test.describe("404", () => {
  test.use({ allowedErrors: [/status of 404/] }); // the 404 response itself is expected
  test("unknown URL shows the 404 page", async ({ page }) => {
    await page.goto("/this-page-does-not-exist");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Go to Home" }).click();
    await page.waitForURL("**/dashboard");
  });
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("new-account pages fit the screen", async ({ page }) => {
    await page.goto("/dashboard");
    await pickState(page, "New account");
    for (const path of ["/dashboard", "/wallet", "/cards", "/transactions", "/team"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(0);
    }
  });
});
