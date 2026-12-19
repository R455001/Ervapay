import { test, expect, iphone } from "./fixtures.mjs";

test.describe("App shell — desktop", () => {
  test("nav groups, active page and breadcrumb", async ({ page }) => {
    await page.goto("/dashboard");
    const ads = page.locator("aside").getByRole("button", { name: "Ads" });
    await expect(ads).toHaveAttribute("aria-expanded", "false");
    await ads.click();
    await expect(ads).toHaveAttribute("aria-expanded", "true");
    await page.locator("aside").getByRole("link", { name: "Campaigns" }).click();
    await page.waitForURL("**/ads/campaigns");
    await expect(page.locator('aside a[aria-current="page"]')).toHaveText("Campaigns");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).locator("li")).toHaveText([
      "BizzMoney",
      "Ads",
      "Campaigns",
    ]);
  });

  test("Cmd/Ctrl+K opens search; first Tab is the skip link", async ({ page }) => {
    await page.goto("/dashboard");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.getByRole("combobox", { name: "Search" })).toBeFocused();
  });

  test("every nav item fits on common laptop and desktop screens", async ({ page }) => {
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      // worst case: the group with most sub-items is open
      await page.goto("/ads/campaigns");
      const hidden = await page.evaluate(() => {
        const box = document.querySelector("aside nav").parentElement.getBoundingClientRect();
        return [...document.querySelectorAll("aside nav a, aside nav button")]
          .filter((el) => el.getBoundingClientRect().height && el.getBoundingClientRect().bottom > box.bottom + 1)
          .map((el) => el.textContent.trim());
      });
      expect(hidden, `${width}×${height}`).toEqual([]);
    }
  });

  test("sidebar to content gap is 20px", async ({ page }) => {
    await page.goto("/wallet");
    const gap = await page.evaluate(
      () =>
        document.querySelector("header").getBoundingClientRect().left -
        document.querySelector("aside").getBoundingClientRect().right,
    );
    expect(Math.round(gap)).toBe(20);
  });
});

test.describe("App shell — phone", () => {
  test.use(iphone);

  test("menu drawer opens, navigates, closes", async ({ page }) => {
    await page.goto("/wallet");
    await page.getByRole("button", { name: "Open menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('a[aria-current="page"]')).toContainText("Balance");
    await dialog.getByRole("link", { name: "Cards" }).click();
    await page.waitForURL("**/cards");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
