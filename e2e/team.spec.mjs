import { test, expect, iphone } from "./fixtures.mjs";

const table = (page) => page.getByRole("table", { name: "Team members" });
const row = (page, text) => table(page).getByRole("row").filter({ hasText: text });

test("invite: validates the email, then adds an Invited row", async ({ page }) => {
  await page.goto("/team");
  await page.getByRole("button", { name: "Invite member" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite team member" });

  await dialog.getByLabel("Work email").fill("marcus@apexgrowth.example");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog.getByText("This person is already in your workspace")).toBeVisible();

  await dialog.getByLabel("Work email").fill("nina@apexgrowth.example");
  await dialog.getByRole("radio", { name: /Finance/ }).click();
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Invite sent")).toBeVisible();
  const invited = row(page, "nina@apexgrowth.example");
  await expect(invited).toContainText("Finance");
  await expect(invited).toContainText("Invited");
  await expect(page.getByText("9", { exact: true })).toBeVisible(); // seats used
});

test("role chips filter the list; owner can't be removed; others can", async ({ page }) => {
  await page.goto("/team");
  await page.getByRole("button", { name: /^Ad Manager/ }).click();
  await expect(table(page).getByRole("row")).toHaveCount(4); // header + 3
  await page.getByRole("button", { name: /^Ad Manager/ }).click();

  await page.getByRole("button", { name: "Actions for Alex Vance" }).click();
  await expect(page.getByRole("menuitem", { name: "You can't remove yourself" })).toHaveAttribute("data-disabled", "");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Actions for Marcus Brody" }).click();
  await page.getByRole("menuitem", { name: "Remove from workspace" }).click();
  const dialog = page.getByRole("dialog", { name: "Remove Marcus Brody?" });
  await expect(dialog).toContainText("card is frozen");
  await dialog.getByRole("button", { name: "Remove member" }).click();
  await expect(row(page, "Marcus Brody")).toHaveCount(0);
});

test("change role", async ({ page }) => {
  await page.goto("/team");
  await page.getByRole("button", { name: "Actions for David Miller" }).click();
  await page.getByRole("menuitem", { name: "Change role" }).click();
  const dialog = page.getByRole("dialog", { name: "Change role for David Miller" });
  await expect(dialog.getByRole("button", { name: "Save role" })).toBeDisabled();
  await dialog.getByRole("radio", { name: /Finance/ }).click();
  await dialog.getByRole("button", { name: "Save role" }).click();
  await expect(row(page, "David Miller")).toContainText("Finance");
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("team table fits", async ({ page }) => {
    await page.goto("/team");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    // Columns fold from the right on a phone; Actions may sit in the expanded row.
    const more = page.getByRole("row", { name: /Rachel Adams/ }).getByRole("button", { name: "Show details" });
    if (await more.isVisible()) await more.click();
    await expect(page.getByRole("button", { name: "Actions for Rachel Adams" })).toBeVisible();
  });
});
