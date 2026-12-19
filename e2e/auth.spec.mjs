import { test, expect, actAs } from "./fixtures.mjs";

// Demo auth (src/lib/demo, all in the browser — a full reload resets the data): every seeded account uses this password; any 6 digits pass email and 2FA codes.
const PASSWORD = "Demo#2026pass";
const NEW_PASSWORD = "Fresh#2026pass";

/** A unique email per run. */
const e2eEmail = (name) => `e2e-${name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.test`;

// These tests sign in and out themselves.
test.use({ signedIn: false });

async function signIn(page, email, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("login: wrong password never says which field is wrong; each user lands in their own app", async ({ page }) => {
  await signIn(page, "alex@apexgrowth.example", "wrong-password-1");
  await expect(page.getByText(/Email or password is incorrect/)).toBeVisible();
  await expect(page.getByText(/Password Demo#2026pass/)).toBeVisible(); // demo hint

  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard");
  await expect(page.getByText("Apex Growth Media").first()).toBeVisible();

  // Opening the admin console switches the demo role to Super Admin.
  await page.goto("/admin");
  await expect(page.getByRole("combobox", { name: "Role" })).toHaveText("Super Admin");
});

test("staff land in the admin console; clients in the client app", async ({ page }) => {
  await signIn(page, "priya@bizzmoney.example");
  await page.waitForURL("**/admin");
  await signIn(page, "clara@northwind.example");
  await page.waitForURL("**/client");
});

test("sign out ends the session", async ({ page }) => {
  await signIn(page, "alex@apexgrowth.example");
  await page.waitForURL("**/dashboard");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
});

test("register: validates, verifies the email code, then business verification", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await expect(page.getByText("Accept the terms to continue")).toBeVisible();

  const email = e2eEmail("register");
  await page.getByLabel("Full name").fill("Robin Hale");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Agency name").fill("Hale Media");
  await page.getByLabel("Create password").fill(PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/register\/verify\?email=/);
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText("any 6 digits work")).toBeVisible();

  // Typed, to cover the typing path.
  await page.getByLabel("Digit 1 of 6").focus();
  await page.keyboard.type("482913");
  await expect(page.getByLabel("Digit 6 of 6")).toHaveValue("3");
  await page.getByRole("button", { name: "Verify" }).click();
  await page.waitForURL("**/onboarding");
  await expect(page.getByRole("heading", { name: "Business details" })).toBeVisible();
});

test("register with an email that already has an account looks the same", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Someone Else");
  await page.getByLabel("Work email").fill("alex@apexgrowth.example");
  await page.getByLabel("Agency name").fill("Copycat Media");
  await page.getByLabel("Create password").fill(NEW_PASSWORD);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL(/\/register\/verify\?email=/);
  // The existing account still signs in with its own password.
  await signIn(page, "alex@apexgrowth.example");
  await page.waitForURL("**/dashboard");
});

test("forgot password and reset screens", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Work email").fill("alex@apexgrowth.example");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.goto("/reset-password?token=demo");
  await page.getByLabel("New password", { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel("Confirm new password").fill(NEW_PASSWORD);
  await page.getByRole("button", { name: "Save new password" }).click();
  await page.waitForURL("**/login");

  await page.goto("/reset-password?error=INVALID_TOKEN");
  await expect(page.getByRole("heading", { name: "This reset link doesn't work" })).toBeVisible();
});

test("two-factor: set up, recovery codes after the code, then asked at sign-in", async ({ page }) => {
  // Demo data lives in the page: after setup, only in-app navigation (no reloads).
  const email = "alex@apexgrowth.example";
  await actAs(page, "u_alex");
  await page.goto("/two-factor");
  await expect(page.getByRole("list", { name: "Recovery codes" })).toHaveCount(0);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await page.getByRole("button", { name: "I’ve added it" }).click();
  await page.getByLabel("Digit 1 of 6").fill("246810");
  await page.getByRole("button", { name: "Verify code" }).click();

  const codes = page.getByRole("list", { name: "Recovery codes" });
  await expect(codes.getByRole("listitem")).toHaveCount(10);
  const recovery = (await codes.getByRole("listitem").first().textContent()).trim();
  const finish = page.getByRole("button", { name: "Finish" });
  await expect(finish).toBeDisabled();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toMatch(/\.txt$/);
  await page.getByRole("checkbox").check();
  await finish.click();
  await page.waitForURL("**/dashboard");

  // Next sign-in asks for a code; a recovery code works.
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL("**/login");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/login/two-factor");
  await page.getByRole("button", { name: "Use a recovery code instead" }).click();
  await page.getByRole("textbox", { name: "Recovery code" }).fill(recovery);
  await page.getByRole("button", { name: "Verify" }).click();
  await page.waitForURL("**/dashboard");

  // Settings → Security: new recovery codes, then turn 2FA off.
  await page.getByRole("link", { name: "Settings" }).first().click();
  await page.getByRole("link", { name: "Security" }).click();
  await page.waitForURL("**/settings/security");
  await expect(page.getByText("Turned on")).toBeVisible();
  await page.getByRole("button", { name: "New recovery codes" }).click();
  let dialog = page.getByRole("dialog", { name: "Create new recovery codes?" });
  await dialog.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await dialog.getByRole("button", { name: "Create codes" }).click();
  dialog = page.getByRole("dialog", { name: "Save your new recovery codes" });
  await expect(dialog.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
  await dialog.getByRole("button", { name: "Done" }).click();

  await page.getByRole("button", { name: "Turn off" }).click();
  dialog = page.getByRole("dialog", { name: "Turn off two-factor?" });
  await dialog.getByLabel("Password", { exact: true }).fill("not-my-password");
  await dialog.getByRole("button", { name: "Turn off" }).click();
  await expect(dialog.getByText("That password isn't right.")).toBeVisible();
  await dialog.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await dialog.getByRole("button", { name: "Turn off" }).click();
  await expect(page.getByText("Not set up yet")).toBeVisible();
});

test("signed-in devices: sign out another one", async ({ page }) => {
  await actAs(page, "u_alex");
  await page.goto("/settings/security");
  const devices = page.locator("section", { has: page.getByRole("heading", { name: "Signed-in devices" }) });
  await expect(devices.getByText("This device")).toBeVisible();
  await expect(devices.getByText("Safari on iPhone")).toBeVisible();
  await devices.getByRole("button", { name: "Sign out" }).first().click();
  await expect(devices.getByText("Safari on iPhone")).toHaveCount(0);
});

test("staff have their own security tab", async ({ page }) => {
  await actAs(page, "u_priya");
  await page.goto("/admin/settings");
  await page.getByRole("tab", { name: "My security" }).click();
  await expect(page.getByRole("heading", { name: "Two-factor authentication" })).toBeVisible();
  await expect(page.getByText("This device")).toBeVisible();
});
