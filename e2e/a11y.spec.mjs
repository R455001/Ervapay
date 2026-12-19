import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures.mjs";

// Every main screen, scanned with axe (WCAG 2.1 A + AA rules).
const PAGES = [
  "/dashboard",
  "/wallet",
  "/wallet/banks",
  "/cards",
  "/transactions",
  "/team",
  "/clients",
  "/clients/northwind",
  "/client",
  "/client/wallet",
  "/client/cards",
  "/client/billing",
  "/client/team",
  "/client/settings",
  "/invite/northwind-demo",
  "/client/ads/accounts",
  "/client/ads/campaigns",
  "/client/ads/campaigns/new",
  "/client/ads/creatives",
  "/client/ads/rules",
  "/client/ads/reports",
  "/ads",
  "/credit",
  "/client/credit",
  "/rewards/cashback",
  "/rewards/refer",
  "/admin",
  "/admin/kyb",
  "/admin/agencies",
  "/admin/agencies/apex",
  "/admin/logs",
  "/ads/campaigns",
  "/ads/reports",
  "/support",
  "/admin/clients",
  "/admin/credit",
  "/admin/payments",
  "/admin/settings",
  "/settings",
  "/settings/branding",
  "/settings/security",
  "/login",
  "/register",
  "/two-factor",
  "/login/two-factor",
  "/forgot-password",
  "/reset-password?token=e2e",
  "/reset-password",
  "/session-expired",
  "/no-access",
  "/onboarding",
];

const scan = (page) =>
  new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    // The demo-state pill is temporary dev tooling.
    .exclude("[data-scenario]")
    .analyze();

const summary = (violations) =>
  violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 3)
        .join(" | ")}`,
  );

for (const path of PAGES) {
  test(`a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await scan(page);
    expect(summary(violations)).toEqual([]);
  });
}

test("a11y: new-account, loading and error states", async ({ page }) => {
  await page.goto("/dashboard");
  for (const scenario of ["empty", "loading", "error"]) {
    await page.evaluate(
      (s) => sessionStorage.setItem("bm-demo-scenario", JSON.stringify({ state: { scenario: s }, version: 0 })),
      scenario,
    );
    for (const path of ["/dashboard", "/cards", "/transactions"]) {
      await page.goto(path);
      const { violations } = await scan(page);
      expect(summary(violations), `${scenario} ${path}`).toEqual([]);
    }
  }
});
