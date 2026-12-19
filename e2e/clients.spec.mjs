import { test, expect, iphone } from "./fixtures.mjs";

const table = (page) => page.getByRole("table", { name: "Clients" });
const row = (page, name) => table(page).getByRole("row").filter({ hasText: name });

test("clients list: title, filters and search", async ({ page }) => {
  await page.goto("/clients");
  // /clients must not be mistaken for the client app (/client)
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator("li")).toHaveText(["BizzMoney", "Clients"]);
  await page.getByRole("radio", { name: /^Paused/ }).click();
  await expect(table(page).getByRole("row")).toHaveCount(2); // header + Orbit Peak
  await page.getByRole("radio", { name: /^All/ }).click();
  await page.getByLabel("Search clients").fill("veloce");
  await expect(row(page, "Veloce Racing Gear")).toBeVisible();
  await expect(row(page, "Northwind Outdoor")).toHaveCount(0);
});

test("invite: duplicate email is caught, then an Invited row is added", async ({ page }) => {
  await page.goto("/clients");
  await page.getByRole("button", { name: "Invite client" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite a client" });
  await dialog.getByLabel("Client company").fill("Lumen Coffee Co.");
  await dialog.getByLabel("Contact name").fill("Rosa Diaz");
  await dialog.getByLabel("Contact email").fill("clara@northwind.example");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog.getByText("This email is already used by a client")).toBeVisible();

  await dialog.getByLabel("Contact email").fill("rosa@lumen.example");
  await dialog.getByLabel("Opening allocation (optional)").fill("2500");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog).toBeHidden();
  await expect(row(page, "Lumen Coffee Co.")).toContainText("Invited");
  await expect(row(page, "Lumen Coffee Co.")).toContainText("$2,500.00");
});

test("allocate from the list: wallets move; take back is capped", async ({ page }) => {
  await page.goto("/clients");
  await page.getByRole("button", { name: "Actions for Aura Living Deco" }).click();
  await page.getByRole("menuitem", { name: "Allocate funds" }).click();
  const dialog = page.getByRole("dialog", { name: "Allocate funds to Aura Living Deco" });

  await dialog.getByRole("radio", { name: "Take back to agency" }).click();
  await dialog.getByLabel("Amount", { exact: true }).fill("5000");
  await dialog.getByRole("button", { name: /Take back/ }).click();
  await expect(dialog.getByText("Aura Living Deco has $1,650.00 to take back")).toBeVisible();

  await dialog.getByRole("radio", { name: "Add to client" }).click();
  await dialog.getByRole("button", { name: "$1,000" }).click();
  await expect(dialog).toContainText("$2,650.00");
  await dialog.getByRole("button", { name: "Allocate $1,000.00" }).click();
  await expect(dialog).toBeHidden();
  await expect(row(page, "Aura Living Deco")).toContainText("$2,650.00");
});

test("client detail: tabs, auto-replenish rules, pause", async ({ page }) => {
  await page.goto("/clients/northwind");
  await expect(page.getByRole("heading", { name: /Northwind Outdoor/ })).toBeVisible();

  await page.getByRole("tab", { name: /Ad accounts/ }).click();
  await expect(page.getByText("Clients connect and manage their own ad accounts")).toBeVisible();
  await expect(page.getByRole("table", { name: "Ad accounts" })).toContainText("Needs re-login");
  await page.getByRole("tab", { name: "Overview" }).click();

  const topUp = page.getByLabel("Top up to");
  await topUp.fill("800");
  await expect(page.getByText("Top up to an amount above the trigger")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await topUp.fill("6000");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("On · below $1,000 → $6,000")).toBeVisible();

  await page.getByRole("button", { name: "More actions for Northwind Outdoor" }).click();
  await page.getByRole("menuitem", { name: "Pause client" }).click();
  await expect(page.getByText("Northwind Outdoor is paused")).toBeVisible();
  await expect(page.getByRole("button", { name: "Issue card" }).first()).toBeDisabled();
});

test("client app: agency branding, client nav, no agency pages", async ({ page }) => {
  await page.goto("/client");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator("li")).toHaveText([
    "Apex Growth Media",
    "Home",
  ]); // agency name from the session (DB)
  const nav = page.getByRole("navigation", { name: "Main" }).first();
  await expect(nav.getByRole("link", { name: "Billing" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Clients" })).toHaveCount(0);
  await expect(page.getByText("Powered by BizzMoney").first()).toBeVisible();
  await expect(page.getByText("Clara Jensen").first()).toBeVisible();
  await page.getByRole("link", { name: "Connect LinkedIn" }).click();
  await page.waitForURL("**/client/ads/accounts");
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("clients pages fit the screen", async ({ page }) => {
    for (const path of ["/clients", "/clients/northwind", "/client"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(0);
    }
  });
});
