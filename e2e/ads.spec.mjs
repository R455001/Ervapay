import { test, expect, iphone } from "./fixtures.mjs";

const accounts = (page) => page.getByRole("list", { name: "Ad platforms" });
const card = (page, name) =>
  accounts(page)
    .getByRole("listitem")
    .filter({ has: page.getByText(name, { exact: true }) });

test("ad accounts: reconnect, and connect a new platform in 3 steps", async ({ page }) => {
  await page.goto("/client/ads/accounts");
  await card(page, "Pinterest").getByRole("button", { name: "Reconnect" }).click();
  await expect(card(page, "Pinterest")).toContainText("Connected");

  await card(page, "LinkedIn")
    .getByRole("button", { name: /Connect/ })
    .click();
  const dialog = page.getByRole("dialog", { name: "Connect LinkedIn" });
  await expect(dialog).toContainText("Step 1 of 3");
  await dialog.getByRole("button", { name: "Continue to LinkedIn" }).click();
  await dialog.getByRole("button", { name: "Use this account" }).click();
  await dialog.getByRole("radio", { name: /Google Ads Scaled/ }).click();
  await dialog.getByRole("button", { name: "Connect" }).click();
  await expect(dialog).toBeHidden();
  await expect(card(page, "LinkedIn")).toContainText("•••• 9104");
});

test("campaigns tree: expand, rejected reason, pause, filters and search", async ({ page }) => {
  await page.goto("/client/ads/campaigns");
  const table = page.getByRole("table", { name: "Campaigns, ad groups and ads" });
  await expect(table).toContainText("Rejected by Meta after your last edit");

  await page.getByRole("button", { name: "Show ad groups in Fall Apparel PMax" }).click();
  await expect(table).toContainText("All products");

  const toggle = page.getByRole("switch", { name: "Black Friday Early Access on" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  await page.getByRole("radio", { name: /In review/ }).click();
  await expect(table.getByRole("row")).toHaveCount(2);
  await expect(table).toContainText("Winter Creator Spotlight");

  await page.getByRole("radio", { name: "All" }).click();
  await page.getByLabel("Search campaigns, ad groups and ads").fill("story banner");
  await expect(table).toContainText("Black Friday Early Access");
  await expect(table).toContainText("Story Banner Promo 20% Off");
  await expect(table).not.toContainText("Fall Apparel PMax");
});

test("builder: budget guard, then publish → in review on the list", async ({ page }) => {
  await page.goto("/client/ads/campaigns/new");
  await page.getByPlaceholder("Name your campaign").fill("Holiday Gift Guide");
  await page.getByLabel("Budget per day").fill("900");
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.getByText(/more than the \$14,100.00 you have/)).toBeVisible();
  await expect(page.getByText(/more than you have — lower the budget/)).toBeVisible();

  await page.getByLabel("Budget per day").fill("150");
  await page.getByRole("button", { name: /Continue to ad set/ }).click();
  await expect(page.getByText("Estimated audience")).toBeVisible();
  await page.getByRole("button", { name: /Canada/ }).click();
  await page.getByRole("button", { name: /Continue to ads/ }).click();

  await page.getByRole("button", { name: /Continue to review/ }).click();
  await expect(page.getByRole("group", { name: "Creative" }).getByText("Pick a creative")).toBeVisible();
  await page.getByRole("radio", { name: /Lifestyle winter set/ }).click();
  await page.getByLabel("Primary text").fill("Warm layers for cold mornings.");
  await page.getByLabel("Headline").fill("Winter layers, 25% off");
  await page.getByLabel("Website URL").fill("https://northwind.example/winter");
  await page.getByRole("button", { name: /Continue to review/ }).click();

  await expect(page.getByText("4 of 4 passed")).toBeVisible();
  await expect(page.getByText("US, CA")).toBeVisible();
  await page.getByRole("button", { name: "Publish to Meta" }).click();
  await page.waitForURL("**/client/ads/campaigns");
  const row = page.getByRole("row").filter({ hasText: "Holiday Gift Guide" });
  await expect(row).toContainText("In review");
});

test("builder: a draft opens with its values and saves back as a draft", async ({ page }) => {
  await page.goto("/client/ads/campaigns/new?draft=k7");
  await expect(page.getByPlaceholder("Name your campaign")).toHaveValue("Holiday Catalog Retargeting");
  await expect(page.getByText(/You can spend/)).toBeVisible();
  await page.getByRole("button", { name: "Save & exit" }).click();
  await page.waitForURL("**/client/ads/campaigns");
  await expect(page.getByRole("row").filter({ hasText: "Holiday Catalog Retargeting" })).toContainText("Draft");
});

test("creatives: used ones can't be deleted; filters; upload", async ({ page }) => {
  await page.goto("/client/ads/creatives");
  await expect(page.getByRole("button", { name: "Delete" })).toBeDisabled();
  await page.getByRole("button", { name: /Gear checklist/ }).click();
  await expect(page.getByText("Not in any ad yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" })).toBeEnabled();

  await page.getByRole("radio", { name: "Videos" }).click();
  await expect(page.getByRole("list", { name: "Creatives" }).getByRole("listitem")).toHaveCount(2);
  await page.getByRole("radio", { name: "All", exact: true }).first().click();

  // 1×1 PNG
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
  await page
    .getByLabel("Upload a creative")
    .setInputFiles({ name: "tiny-banner.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("heading", { name: "tiny-banner" })).toBeVisible();
  await expect(page.getByText("Too small — upload at least 1080 px").first()).toBeVisible();
});

test("rules: create with a live sentence; undo an action", async ({ page }) => {
  await page.goto("/client/ads/rules");
  await page.getByRole("button", { name: "Create rule" }).click();
  const drawer = page.getByRole("dialog", { name: "Create rule" });
  await drawer.getByLabel("Rule name").fill("Lower budget on weak ROAS");
  await drawer.getByLabel("Metric").click();
  await page.getByRole("option", { name: "ROAS" }).click();
  await drawer.getByLabel("Is").click();
  await page.getByRole("option", { name: "Below" }).click();
  await drawer.getByLabel("Value").fill("1.5");
  await drawer.getByLabel("Action").click();
  await page.getByRole("option", { name: "Change the budget" }).click();
  await drawer.getByLabel("Change (%)").fill("-20");
  await expect(drawer).toContainText("If ROAS is below 1.5× for 3 days, lower the daily budget by 20%");
  await drawer.getByRole("button", { name: "Create and turn on" }).click();
  await expect(page.getByRole("list", { name: "Rules" })).toContainText("Lower budget on weak ROAS");

  await page.getByRole("button", { name: "Undo" }).first().click();
  await expect(page.getByRole("table", { name: "Rule activity" })).toContainText("undone");
});

test("reports: breakdown by platform and a shorter range", async ({ page }) => {
  await page.goto("/client/ads/reports");
  await expect(page.getByText("$18,450.00").first()).toBeVisible();
  await page.getByLabel("Breakdown").click();
  await page.getByRole("option", { name: "By platform" }).click();
  const table = page.getByRole("table", { name: "Results by platform" });
  await expect(table.getByRole("row")).toHaveCount(3); // header + Meta + Google
  await page.getByRole("radio", { name: "Last 7 days" }).click();
  await expect(page.getByText("$18,450.00")).toHaveCount(0);
});

test("agency ads overview: read-only results and what needs attention", async ({ page }) => {
  await page.goto("/ads");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator("li")).toHaveText([
    "BizzMoney",
    "Ads",
    "Overview",
  ]);
  await expect(page.getByText("$84,220.00")).toBeVisible();
  await expect(page.getByText("Ad rejected")).toBeVisible();
  await expect(page.getByText("Needs re-login")).toBeVisible();
  await expect(page.getByText("Client paused")).toBeVisible();
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("ads pages fit the screen", async ({ page }) => {
    for (const path of [
      "/client/ads/accounts",
      "/client/ads/campaigns",
      "/client/ads/campaigns/new",
      "/client/ads/creatives",
      "/client/ads/rules",
      "/client/ads/reports",
      "/ads",
    ]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBe(0);
    }
  });
});
