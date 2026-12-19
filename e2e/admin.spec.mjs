import { test, expect, iphone } from "./fixtures.mjs";

const kybRow = (page, name) =>
  page.getByRole("table", { name: "KYB applications" }).getByRole("row").filter({ hasText: name });

async function matchAll(drawer) {
  const groups = drawer.getByRole("radiogroup", { name: /does it match/ });
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all()) await group.getByRole("radio", { name: "Matches" }).click();
}

test("overview: Internal shell and the action queue", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText("Internal", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "KYB review" })).toBeVisible();
  await page.getByRole("link", { name: "Review KYB" }).click();
  await expect(page).toHaveURL(/\/admin\/kyb$/);
});

test("kyb: approve unlocks only when every document matches", async ({ page }) => {
  await page.goto("/admin/kyb");
  await page.getByRole("button", { name: "Kinetic Lead Labs LLC" }).click();
  const drawer = page.getByRole("dialog", { name: "Kinetic Lead Labs LLC" });
  const approve = drawer.getByRole("button", { name: "Approve KYB" });
  await expect(approve).toBeDisabled();
  await matchAll(drawer);
  await approve.click();
  await expect(drawer).toBeHidden();
  await expect(page.getByText("Kinetic Lead Labs LLC approved")).toBeVisible();
  await expect(kybRow(page, "Kinetic Lead Labs LLC")).toHaveCount(0);
});

test("kyb: a pending owner ID blocks approval; reject needs a reason", async ({ page }) => {
  await page.goto("/admin/kyb");
  await page.getByRole("button", { name: "Horizon Scale Media LLC" }).click();
  const drawer = page.getByRole("dialog", { name: "Horizon Scale Media LLC" });
  await matchAll(drawer);
  await expect(drawer.getByRole("button", { name: "Approve KYB" })).toBeDisabled();
  await drawer.getByRole("button", { name: "Reject" }).click();
  const dialog = page.getByRole("dialog", { name: "Reject Horizon Scale Media LLC?" });
  await expect(dialog.getByRole("button", { name: "Reject application" })).toBeDisabled();
  await dialog.getByLabel(/Reason/).fill("Address is a mail drop");
  await dialog.getByRole("button", { name: "Reject application" }).click();
  await expect(kybRow(page, "Horizon Scale Media LLC")).toHaveCount(0);
});

test("agencies: filter, freeze with a reason, open detail", async ({ page }) => {
  await page.goto("/admin/agencies");
  const table = page.getByRole("table", { name: "Agencies" });
  await page.getByRole("radio", { name: "Frozen" }).click();
  await expect(table.getByRole("row")).toHaveCount(2);
  await page.getByRole("radio", { name: "All" }).click();
  await page.getByRole("button", { name: "Actions for Klarity Ads" }).click();
  await page.getByRole("menuitem", { name: "Freeze" }).click();
  const dialog = page.getByRole("dialog", { name: "Freeze Klarity Ads?" });
  await dialog.getByLabel(/Reason/).fill("Failed top-up under review");
  await dialog.getByRole("button", { name: "Freeze agency" }).click();
  await expect(table.getByRole("row").filter({ hasText: "Klarity Ads" })).toContainText("Frozen");

  await page.getByRole("link", { name: "Apex Growth Media" }).click();
  await expect(page.getByRole("heading", { name: "Apex Growth Media" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Apex Growth Media clients" })).toContainText("Northwind Outdoor");
});

test("logs: inspect a failed call and retry it", async ({ page }) => {
  await page.goto("/admin/logs");
  await page.getByRole("button", { name: /\/act_849201\/campaigns/ }).click();
  const drawer = page.getByRole("dialog", { name: "Meta API call" });
  await expect(drawer.getByText("tr_meta_8839102")).toBeVisible();
  await expect(drawer.getByText("OAuthException")).toBeVisible();
  await drawer.getByRole("button", { name: "Retry call" }).click();
  await expect(page.getByText("Meta call retried")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /Emails/ }).click();
  await expect(page.getByText("Bounced").filter({ visible: true })).toBeVisible();
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("admin pages fit a phone", async ({ page }) => {
    for (const path of ["/admin", "/admin/kyb", "/admin/agencies", "/admin/agencies/apex", "/admin/logs"]) {
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
});
