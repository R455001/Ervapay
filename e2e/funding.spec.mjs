import { test, expect, iphone } from "./fixtures.mjs";

// Walsh Media Lab (src/mock/store.js): $30,500 available, 3 banks, 2 transfers.
// Nothing here submits a transfer: other specs read the same wallet in parallel.
test.use({ as: "wallet" });

const amount = (dialog) => dialog.getByRole("textbox", { name: "Amount" });

test.describe("Add funds", () => {
  test("methods, linked banks and limits", async ({ page }) => {
    await page.goto("/wallet");
    await page.getByRole("button", { name: "Add funds" }).first().click();
    const d = page.getByRole("dialog", { name: "Add funds" });
    await expect(d.getByRole("radio", { name: /Card/ })).toHaveCount(0);
    await expect(d.getByRole("combobox", { name: "From bank" })).toContainText("Test Bank");
    await d.getByRole("combobox", { name: "From bank" }).click();
    await expect(page.getByRole("option")).toHaveCount(2); // the verifying bank can't be used yet
    await page.keyboard.press("Escape");

    await amount(d).fill("30000");
    await d.getByRole("button", { name: "Add $30,000" }).click();
    await expect(d.getByText("ACH pull from linked bank allows up to $25,000 at a time")).toBeVisible();
    await expect(amount(d)).toHaveAttribute("aria-invalid", "true");
    await amount(d).fill("5");
    await d.getByRole("button", { name: "Add $5" }).click();
    await expect(d.getByText("Minimum is $10")).toBeVisible();

    await d.getByRole("radio", { name: /Wire transfer/ }).click();
    await expect(d.getByRole("combobox", { name: "From bank" })).toHaveCount(0);
    await d.getByRole("button", { name: "View wire details" }).click();
    await page.waitForURL("**/wallet#account-details");
  });

  test("typing replaces the amount (never appends)", async ({ page }) => {
    await page.goto("/wallet");
    await page.getByRole("button", { name: "Add funds" }).first().click();
    const input = amount(page.getByRole("dialog"));
    await input.click();
    await page.keyboard.type("750");
    await expect(input).toHaveValue("750");
    await page.keyboard.press("Tab");
    await expect(input).toHaveValue("750.00");
    await input.focus();
    await page.keyboard.type("1234.567");
    await expect(input).toHaveValue("1234.56");
  });
});

test("Withdraw: required, Max, balance limit", async ({ page }) => {
  await page.goto("/wallet");
  await page.getByRole("button", { name: "Withdraw" }).first().click();
  const w = page.getByRole("dialog", { name: "Withdraw funds" });
  await expect(w.getByText("5 PM ET")).toBeVisible();
  await w.getByRole("button", { name: "Withdraw", exact: true }).click();
  await expect(w.getByText("Enter an amount")).toBeVisible();
  await w.getByRole("button", { name: "Max" }).click();
  await expect(amount(w)).toHaveValue("30,500.00");
  await amount(w).fill("60000");
  await w.getByRole("button", { name: /Withdraw \$60,000/ }).click();
  await expect(w.getByText("You have $30,500.00 available")).toBeVisible();
});

test("funding page lists transfers", async ({ page }) => {
  await page.goto("/wallet/funding");
  const rows = page.getByRole("listitem").filter({ hasText: "Test Bank •••• 6789" });
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: "Withdrawal" })).toContainText("-$4,500.00");
  await expect(rows.filter({ hasText: "Withdrawal" })).toContainText("Completed");
  await expect(rows.filter({ hasText: "Added from bank" })).toContainText("Processing");
});

test.describe("phone", () => {
  test.use(iphone);
  test("Add funds is a full-width bottom sheet", async ({ page }) => {
    await page.goto("/wallet");
    await page.getByRole("button", { name: "Add funds" }).first().click();
    const d = page.getByRole("dialog");
    await expect(d.getByRole("combobox", { name: "From bank" })).toBeVisible();
    await page.waitForTimeout(350); // sheet animation
    const box = await d.boundingBox();
    const vp = page.viewportSize();
    expect(Math.round(box.width)).toBe(vp.width);
    expect(Math.round(box.y + box.height)).toBe(vp.height);
    expect(await d.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });
});
