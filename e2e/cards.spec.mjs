import { test, expect, iphone } from "./fixtures.mjs";

// Walsh Media Lab's cards (src/lib/demo/store.js — the fixed demo agency for e2e).
// Demo data lives in the page and resets on every page.goto.
test.use({ as: "wallet" });
test.describe.configure({ mode: "serial" }); // later tests add and cancel cards

const tiles = (page) => page.locator("ul[aria-label=Cards] > li");
const tile = (page, name) => page.locator("article", { hasText: name });
const openCard = (page, name) => tile(page, name).click({ position: { x: 40, y: 40 } });

test("grid: statuses, spend, filters, search, list view", async ({ page }) => {
  await page.goto("/cards");
  await expect(tiles(page)).toHaveCount(4);
  const meta = tile(page, "Meta Ads – US");
  await expect(meta).toContainText("$8,450.00");
  await expect(meta).toContainText("84.5% of limit used");
  const tiktok = tile(page, "TikTok Ads");
  await expect(tiktok.getByText("Awaiting cardholder")).toBeVisible();
  await expect(tiktok).toContainText("Waiting for Omar to accept the terms");

  await page.getByRole("radio", { name: /Frozen/ }).click();
  await expect(tiles(page)).toHaveCount(1);
  await page.getByRole("radio", { name: "All", exact: true }).click();
  await page.getByRole("searchbox", { name: "Search cards" }).fill("omar");
  await expect(tiles(page)).toHaveCount(1);
  await page.getByRole("searchbox", { name: "Search cards" }).fill("");
  await page.getByRole("radio", { name: "List view" }).click();
  await expect(page.getByRole("table", { name: "Cards" })).toBeVisible();
});

test("drawer: payments with a decline, limits, history", async ({ page }) => {
  await page.goto("/cards");
  await openCard(page, "Meta Ads – US");
  const drawer = page.getByRole("dialog", { name: "Card details" });
  await expect(drawer.getByText("3 payments")).toBeVisible();
  await expect(drawer.getByText("Declined", { exact: true })).toBeVisible();
  await expect(drawer.getByText(/Over the card's limit or not an allowed category/)).toBeVisible();
  await expect(drawer.getByText("$1,550.00")).toBeVisible(); // remaining of $10,000
  await expect(drawer.getByRole("button", { name: "Show details" })).toBeVisible();
  await drawer.getByRole("tab", { name: "Limits" }).click();
  await expect(drawer.getByText("$10,000 per month")).toBeVisible();
  await drawer.getByRole("tab", { name: "History" }).click();
  await expect(drawer.getByText("Card issued")).toBeVisible();

  await drawer.getByRole("button", { name: "Edit limits" }).click();
  const edit = page.getByRole("dialog", { name: "Edit limits · Meta Ads – US" });
  await edit.getByLabel("Spend limit").fill("5000");
  await expect(edit.getByText(/Already \$8,450.00 spent/)).toBeVisible();
  await expect(edit.getByRole("button", { name: "Save limits" })).toBeDisabled();
});

test("a pending card waits for its cardholder", async ({ page }) => {
  await page.goto("/cards");
  await openCard(page, "TikTok Ads");
  const drawer = page.getByRole("dialog", { name: "Card details" });
  await expect(drawer.getByText(/Waiting for Omar Diaz to accept/)).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Freeze" })).toHaveCount(0);
  await expect(drawer.getByRole("button", { name: "Show details" })).toHaveCount(0);
});

test("issue card: validation, 'Any' rule, preview, for a teammate → waits", async ({ page }) => {
  await page.goto("/cards");
  await page.getByRole("button", { name: "Issue card" }).click();
  const d = page.getByRole("dialog", { name: "Issue virtual card" });
  await d.getByRole("button", { name: "Issue card" }).click();
  await expect(d.getByText("Give the card a name")).toBeVisible();

  await d.getByRole("textbox", { name: "Card nickname" }).fill("Pinterest Ads");
  const preview = d.getByLabel("Card preview");
  await expect(preview.getByText("Pinterest Ads").first()).toBeVisible();
  await expect(preview.getByText("Right away")).toBeVisible(); // Wendy already accepted the terms
  await d.getByRole("button", { name: "Any" }).click();
  await expect(d.getByRole("button", { name: "Advertising" })).toHaveAttribute("aria-pressed", "false");
  await d.getByRole("button", { name: "Software" }).click();
  await expect(d.getByRole("button", { name: "Any" })).toHaveAttribute("aria-pressed", "false");
  await d.getByRole("radio", { name: "Coral" }).click();

  await d.getByRole("combobox", { name: "Cardholder" }).click();
  await page.getByRole("option", { name: /Omar Diaz/ }).click();
  await expect(d.getByText(/Omar Diaz accepts Stripe's cardholder terms/)).toBeVisible();
  await expect(preview.getByText("After Omar Diaz accepts the terms")).toBeVisible();
  await d.getByRole("button", { name: "Issue card" }).click();
  await expect(page.getByText("Pinterest Ads is waiting for Omar Diaz")).toBeVisible();
  await expect(tile(page, "Pinterest Ads").getByText("Awaiting cardholder")).toBeVisible();
});

test("cancel a card: confirm, then it's cancelled", async ({ page }) => {
  await page.goto("/cards");
  await page.getByRole("button", { name: "More actions for Google Ads Global" }).click();
  await page.getByRole("menuitem", { name: "Cancel card" }).click();
  const confirm = page.getByRole("dialog", { name: "Cancel this card?" });
  await expect(confirm).toContainText("can't be undone");
  await confirm.getByRole("button", { name: "Cancel card" }).click();
  await expect(page.getByText("Google Ads Global cancelled")).toBeVisible();
  await expect(tile(page, "Google Ads Global").getByText("Cancelled", { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).pointerEvents)).not.toBe("none");
});

test.describe("cardholder", () => {
  test.use({ as: "walletMember" });
  test("sees the terms prompt for his waiting card; can freeze, not issue or cancel", async ({ page }) => {
    await page.goto("/cards");
    const banner = page.getByRole("region", { name: "Cards waiting for you" });
    await expect(banner).toContainText("A card is waiting for you");
    await expect(banner.getByRole("button", { name: "Accept terms and turn on" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Issue card" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "More actions for Meta Ads – US" })).toBeVisible();
    await page.getByRole("button", { name: "More actions for Meta Ads – US" }).click();
    // Ad Manager (VyrePay preset): may freeze a card, not cancel it.
    await expect(page.getByRole("menuitem", { name: "Freeze card" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Cancel card" })).toHaveCount(0);
  });
});

test.describe("phone", () => {
  test.use(iphone);
  test("no overflow; drawer is full width", async ({ page }) => {
    await page.goto("/cards");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(
      0,
    );
    await openCard(page, "Meta Ads – US");
    const d = page.getByRole("dialog");
    await expect(d).toBeVisible();
    await page.waitForTimeout(350);
    expect(Math.round((await d.boundingBox()).width)).toBe(page.viewportSize().width);
  });
});
