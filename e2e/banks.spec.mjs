import { test, expect, iphone } from "./fixtures.mjs";

// Walsh Media Lab's banks (src/mock/store.js). Removing is only confirmed, not done: other specs use these banks.
test.use({ as: "wallet" });

const card = (page, name) => page.locator("article", { hasText: name });

test("linked banks: statuses, link card, same-height rows", async ({ page }) => {
  await page.goto("/wallet/banks");
  const list = page.getByRole("list", { name: "Linked banks" });
  await expect(list.getByRole("listitem")).toHaveCount(4); // 3 banks + "Link a new bank"
  await expect(card(page, "Test Bank").getByText("Default", { exact: true })).toBeVisible();
  const verifying = card(page, "Test Savings Bank");
  await expect(verifying.getByText("Confirm deposits").first()).toBeVisible();
  await expect(verifying.getByText(/Two small deposits arrive/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Link a new bank" })).toBeVisible();

  const boxes = await list.locator("> li").evaluateAll((els) =>
    els.map((e) => ({
      top: Math.round(e.getBoundingClientRect().top),
      h: Math.round(e.getBoundingClientRect().height),
    })),
  );
  for (const row of Object.values(Object.groupBy(boxes, (b) => b.top)))
    expect(new Set(row.map((b) => b.h)).size).toBe(1);
});

test("set default, remove confirm", async ({ page }) => {
  await page.goto("/wallet/banks");
  const setDefault = async (name) => {
    await page.getByRole("button", { name: `More actions for ${name}` }).click();
    await page.getByRole("menuitem", { name: "Set as default" }).click();
    await expect(card(page, name).getByText("Default", { exact: true })).toBeVisible();
  };
  await setDefault("Test Credit Union");
  await expect(card(page, "Test Bank").getByText("Default", { exact: true })).toHaveCount(0);
  await setDefault("Test Bank"); // back, for the other specs

  await page.getByRole("button", { name: "More actions for Test Credit Union" }).click();
  await page.getByRole("menuitem", { name: "Remove bank" }).click();
  const confirm = page.getByRole("dialog", { name: "Remove this bank?" });
  await expect(confirm).toContainText("Test Credit Union •••• 4321");
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toHaveCount(0);
  // the menu → dialog hand-off must not leave the page unclickable
  expect(await page.evaluate(() => getComputedStyle(document.body).pointerEvents)).not.toBe("none");
});

test.describe("phone", () => {
  test.use(iphone);
  test("no horizontal overflow", async ({ page }) => {
    await page.goto("/wallet/banks");
    await expect(card(page, "Test Bank")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
  });
});
