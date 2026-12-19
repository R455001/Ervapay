import { readFileSync } from "node:fs";
import { test, expect, iphone } from "./fixtures.mjs";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const count = async (page) => Number((await page.getByText(/^\d+ transactions$/).textContent()).split(" ")[0]);

test("filters, pagination and search", async ({ page }) => {
  await page.goto("/transactions");
  expect(await count(page)).toBe(19); // 30D default
  await expect(page.locator("tbody tr:not([id^=row-detail])")).toHaveCount(8);
  await page.getByRole("button", { name: "Page 2" }).click();
  await expect(page.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("radio", { name: "7D" }).click();
  expect(await count(page)).toBe(9);
  await expect(page.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Failed" }).click();
  expect(await count(page)).toBe(1);
  await page.getByRole("button", { name: "Clear filters" }).click();

  await page.getByRole("searchbox", { name: "Search transactions" }).fill("TXN_04");
  expect(await count(page)).toBe(1);
});

test("row details with copy, CSV export and sort", async ({ page }) => {
  await page.goto("/transactions");
  await page.getByRole("button", { name: "Show details" }).first().click();
  const detail = page.locator("tr[id^=row-detail-]").first();
  for (const label of ["Transaction ID", "Merchant category", "Settlement rail"]) {
    await expect(detail.getByText(label)).toBeVisible();
  }
  await detail.getByRole("button", { name: "Copy Transaction ID" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^TXN_/);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export CSV" }).click(),
  ]);
  const lines = readFileSync(await download.path(), "utf8").split("\n");
  expect(lines[0]).toMatch(/^Transaction ID,/);
  expect(lines.length - 1).toBe(await count(page));

  await page.getByRole("button", { name: "Amount" }).click();
  await expect(page.locator("th[aria-sort]")).toHaveCount(1);
});

test.describe("phone", () => {
  test.use(iphone);
  test("no horizontal overflow", async ({ page }) => {
    await page.goto("/transactions");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
  });
});
