import { test, expect, iphone } from "./fixtures.mjs";

test("agency campaigns: read-only list with client, platform and status filters", async ({ page }) => {
  await page.goto("/ads/campaigns");
  const table = page.getByRole("table", { name: "Client campaigns" });
  await expect(table).toContainText("Black Friday Early Access");
  await expect(table.getByRole("switch")).toHaveCount(0); // no on/off for the agency
  await page.getByRole("combobox", { name: "Client" }).click();
  await page.getByRole("option", { name: "Veloce Racing Gear" }).click();
  await expect(table).not.toContainText("Northwind Outdoor");
  await page.getByLabel("Search campaigns").fill("helmet");
  await expect(table.getByRole("row")).toHaveCount(2); // header + Helmet Launch Video
  await page.getByRole("radio", { name: "Paused" }).click(); // every Veloce campaign is running
  await expect(table).toContainText("No campaigns match");
});

test("agency reports: totals match the clients; breakdown by platform; CSV", async ({ page }) => {
  await page.goto("/ads/reports");
  await expect(page.getByRole("table", { name: "Results by client" })).toContainText("$18,450.00");
  await page.getByRole("radio", { name: "By platform" }).click();
  await expect(page.getByRole("table", { name: "Results by platform" })).toContainText("LinkedIn");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe("client-ads-platform.csv");
});

test("support: search answers, validation, message adds a request", async ({ page }) => {
  await page.goto("/support");
  await page.getByLabel("Search help").fill("declined");
  await expect(page.getByText("Why was a card payment declined?")).toBeVisible();
  await expect(page.getByText("How do I add someone to my team?")).toHaveCount(0);
  await page.getByText("Why was a card payment declined?").click();
  await expect(page.getByText(/most common reasons/)).toBeVisible();

  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Pick a topic")).toBeVisible();
  await page.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: "Cards" }).click();
  await page.getByLabel("Subject").fill("Card declined at Meta");
  await page.getByLabel("Message").fill("Card 4821 was declined twice today on Meta Ads.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent · T-1045")).toBeVisible();
  await expect(page.getByText("Card declined at Meta")).toBeVisible();
});

test("admin clients: search across agencies and filter by agency", async ({ page }) => {
  await page.goto("/admin/clients");
  const table = page.getByRole("table", { name: "All clients" });
  await page.getByLabel("Search clients").fill("nimbus");
  await expect(table).toContainText("ScaleBridge Partners");
  await page.getByLabel("Search clients").fill("");
  await page.getByRole("combobox", { name: "Agency" }).click();
  await page.getByRole("option", { name: "Vanguard Media Co" }).click();
  await expect(table.getByRole("row")).toHaveCount(4); // header + 3
});

test("admin credit and payments: late repayments; retry a failed top-up", async ({ page }) => {
  await page.goto("/admin/credit");
  await expect(page.getByText("6 days late")).toBeVisible();
  await page.getByRole("button", { name: "Remind agency" }).first().click();
  await expect(page.getByText("Beacon Digital Labs reminded")).toBeVisible();

  await page.goto("/admin/payments");
  await page.getByRole("radio", { name: "Failed 2" }).click();
  const table = page.getByRole("table", { name: "Payments" });
  await expect(table.getByRole("row")).toHaveCount(3);
  await page.getByRole("button", { name: "Retry $15,000.00 top-up for Klarity Ads" }).click();
  await expect(page.getByText("$15,000.00 top-up retried")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Failed 1" })).toBeVisible();
});

test("admin settings: plan fee saves; bad cashback rate blocks save; invite", async ({ page }) => {
  await page.goto("/admin/settings");
  await page.getByLabel("Pro monthly fee").fill("249");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Plans saved")).toBeVisible();

  await page.getByRole("tab", { name: "Cashback" }).click();
  await page.getByLabel("Growth cashback rate (%)").fill("9");
  await expect(page.getByText("Each rate must be more than 0% and at most 5%.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toHaveCount(0);

  await page.getByRole("tab", { name: /Admin team/ }).click();
  await page.getByRole("button", { name: "Invite" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite to the admin team" });
  await dialog.getByLabel("Work email").fill("sam@gmail.example");
  await expect(dialog.getByText("Use a BizzMoney work email")).toBeVisible();
  await dialog.getByLabel("Work email").fill("sam@bizzmoney.example");
  await dialog.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByRole("table", { name: "Admin team" })).toContainText("sam@bizzmoney.example");
});

test.describe("phone", () => {
  test.use({ ...iphone });
  test("UI-9 pages fit a phone", async ({ page }) => {
    for (const path of [
      "/ads/campaigns",
      "/ads/reports",
      "/support",
      "/admin/clients",
      "/admin/credit",
      "/admin/payments",
      "/admin/settings",
    ]) {
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
});
