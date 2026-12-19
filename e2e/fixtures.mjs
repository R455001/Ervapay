import { test as base, expect, devices } from "@playwright/test";

/** Demo users (src/lib/demo/store.js) — "signing in" is the Role dropdown's choice in localStorage. */
const ACCOUNTS = {
  agency: "u_alex",
  client: "u_clara",
  admin: "u_priya",
  // Walsh Media Lab: a second demo agency with fixed numbers for the money specs — test.use({ as: "wallet" }).
  wallet: "u_wendy",
  // Same agency, an ad manager whose card waits for him to accept the cardholder terms.
  walletMember: "u_omar_walsh",
};

/** Which seed account a URL belongs to: /client… → client, /admin… → staff, the rest → agency. */
function areaFor(url) {
  const path = new URL(url, "http://localhost").pathname;
  if (path === "/client" || path.startsWith("/client/")) return "client";
  if (path === "/admin" || path.startsWith("/admin/")) return "admin";
  return "agency";
}

/**
 * `test` with two extra rules for every test:
 *  - it is "signed in" (Role dropdown) as the seed account for the page it opens
 *    (opt out with test.use({ signedIn: false }); pick one with test.use({ as: "wallet" }));
 *  - the page must not log any console error or throw.
 * Import { test, expect, iphone } from here.
 */
export const test = base.extend({
  // Console errors a test expects, e.g. the 404 response of a missing page:
  //   test.use({ allowedErrors: [/status of 404/] })
  allowedErrors: [[], { option: true }],
  signedIn: [true, { option: true }],
  // Sign in as this account instead of the one picked by URL, e.g. test.use({ as: "wallet" }).
  as: [null, { option: true }],

  page: async ({ page, allowedErrors, signedIn, as }, use) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    // Wait for the app to hydrate before tests click: a click that lands
    // before React attaches its handlers is lost.
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      if (signedIn) {
        const userId = ACCOUNTS[as ?? areaFor(url)];
        // Set before the app's scripts run on the next load (same origin as baseURL).
        await page.addInitScript((id) => {
          localStorage.setItem("bm-demo-user", JSON.stringify({ state: { userId: id }, version: 0 }));
        }, userId);
      }
      return goto(url, { waitUntil: "networkidle", ...options });
    };
    await use(page);
    const unexpected = errors.filter((e) => !allowedErrors.some((re) => re.test(e)));
    expect(unexpected, "console errors / page errors").toEqual([]);
  },
});

/** Be this demo user from the next page load on (what the Role dropdown does). */
export async function actAs(page, userId) {
  await page.addInitScript((id) => {
    localStorage.setItem("bm-demo-user", JSON.stringify({ state: { userId: id }, version: 0 }));
  }, userId);
}

// iPhone 14 emulation, kept on Chrome (the device preset defaults to WebKit).
const { defaultBrowserType: _ignored, ...iphone14 } = devices["iPhone 14"];
export const iphone = iphone14;

export { expect };

/** Panel (glass section) that has a heading with this name. */
export const panel = (page, name) => page.locator("section", { has: page.getByRole("heading", { name }) });
