import { test, expect, iphone, actAs } from "./fixtures.mjs";

test("client signs in with their email and lands in the client app", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Work email").fill("clara@northwind.example");
  await page.getByLabel("Password", { exact: true }).fill("Demo#2026pass");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/client");
  await expect(page.getByRole("heading", { name: "Welcome back, Clara" })).toBeVisible();
});

test("accept invite: sets a password, then the client app; bad links say so", async ({ page }) => {
  await page.goto("/invite/northwind-demo");
  // The invite flow is still demo (BE-4): it lands in the client app as the seed client.
  await actAs(page, "u_clara");
  await expect(page.getByText("Apex Growth invited you to Northwind Outdoor.")).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveValue("clara@northwind.example");
  await page.getByRole("button", { name: "Accept invite" }).click();
  await expect(page.getByText("Accept the terms to continue")).toBeVisible();
  await page.getByLabel("Create password").fill("Northwind#2026");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Accept invite" }).click();
  await page.waitForURL("**/client");

  await page.goto("/invite/old-link");
  await expect(page.getByRole("heading", { name: "This invite link doesn't work" })).toBeVisible();
});

test("wallet: filter and request funds", async ({ page }) => {
  await page.goto("/client/wallet");
  await expect(page.getByText(/Auto top-up is on/)).toBeVisible();
  const table = page.getByRole("table", { name: "Wallet activity" });
  await page.getByRole("radio", { name: "Money in" }).click();
  await expect(table.getByRole("row")).toHaveCount(4); // header + 3
  await page.getByRole("button", { name: "Request funds" }).click();
  const dialog = page.getByRole("dialog", { name: "Request funds from Apex Growth" });
  await dialog.getByRole("button", { name: "Send request" }).click();
  await expect(dialog.getByText("Enter an amount")).toBeVisible();
  await dialog.getByLabel("Amount").fill("3000");
  await dialog.getByLabel("Needed by").click();
  await page.getByRole("option", { name: "This week" }).click();
  await dialog.getByLabel("What it's for").fill("Black Friday on Meta");
  await dialog.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Waiting for Apex Growth")).toBeVisible();
});

test("cards: show details (hidden on close) and freeze", async ({ page }) => {
  await page.goto("/client/cards");
  await page.getByRole("button", { name: "Show details" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Meta Primary details" });
  await expect(dialog.getByText("4000 0012 3456 4821")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("4000 0012 3456 4821")).toHaveCount(0);

  await page.getByRole("button", { name: "Freeze" }).first().click();
  await expect(page.getByRole("button", { name: "Unfreeze" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show details" }).first()).toBeDisabled();
});

test("billing: pay the due statement by ACH → processing", async ({ page }) => {
  await page.goto("/client/billing");
  await page.getByRole("button", { name: "Pay now" }).click();
  const dialog = page.getByRole("dialog", { name: "Pay October statement" });
  await dialog.getByRole("radio", { name: /Card/ }).click();
  await expect(dialog.getByRole("button", { name: "Pay $18,365.93" })).toBeVisible(); // + 3% card fee
  await dialog.getByRole("radio", { name: /Bank transfer/ }).click();
  await dialog.getByRole("button", { name: "Pay $17,831.00" }).click();
  await expect(page.getByText("You're all paid up")).toBeVisible();
  await expect(page.getByRole("table", { name: "Statements" })).toContainText("Processing");
});

test("team: invite and the last admin is protected", async ({ page }) => {
  await page.goto("/client/team");
  await page.getByRole("button", { name: "Actions for Clara Jensen" }).click();
  await expect(page.getByRole("menuitem", { name: "Make Campaign manager" })).toHaveAttribute("data-disabled", "");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Invite member" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite to your team" });
  await dialog.getByLabel("Email").fill("ben@northwind.example");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(dialog.getByText("This person is already on your team")).toBeVisible();
  await dialog.getByLabel("Email").fill("lee@northwind.example");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByRole("table", { name: "Team members" })).toContainText("lee@northwind.example");
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("client pages fit the screen", async ({ page }) => {
    for (const path of ["/client/wallet", "/client/cards", "/client/billing", "/client/team", "/client/settings"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(0);
    }
  });
});
