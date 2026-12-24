import { expect, type Page, test } from "@playwright/test";
import postgres from "postgres";
import { signInApi, signUpVerified } from "../support/auth";
import { totpCode } from "../support/auth-ui/helpers";

const ORIGIN = { origin: "http://localhost:3010" };
const NOT_FOUND = "This page could not be found.";

async function grantAdmin(email: string): Promise<void> {
  if (!process.env.DATABASE_URL) process.loadEnvFile(".env.local");
  const sql = postgres(process.env.DATABASE_URL as string, { max: 1 });
  await sql`update "user" set role = 'admin' where email = ${email}`;
  await sql.end();
}

/** Enables TOTP through the API, then signs in again so the session comes from a real 2FA challenge. */
async function signInWithTwoFactor(page: Page, email: string, password: string): Promise<void> {
  const enabled = await page.request.post("/api/auth/two-factor/enable", { data: { password }, headers: ORIGIN });
  const { totpURI } = await enabled.json();
  const secret = new URL(totpURI).searchParams.get("secret") as string;
  const verified = await page.request.post("/api/auth/two-factor/verify-totp", {
    data: { code: totpCode(secret) },
    headers: ORIGIN,
  });
  expect(verified.ok()).toBe(true);

  await page.context().clearCookies();
  await signInApi(page, email, password);
  const challenged = await page.request.post("/api/auth/two-factor/verify-totp", {
    data: { code: totpCode(secret) },
    headers: ORIGIN,
  });
  expect(challenged.ok()).toBe(true);
}

test("visitors are sent to sign-in", async ({ page }) => {
  await page.goto("/admin/users");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin%2Fusers$/);
});

test("a regular user cannot see any admin screen", async ({ page }) => {
  const { email } = await signUpVerified(page, "adm-no");
  for (const path of ["/admin", "/admin/users", "/admin/examples/form"]) {
    await page.goto(path);
    await expect(page.getByText(NOT_FOUND)).toBeVisible();
    await expect(page.getByText(email)).toHaveCount(0);
  }
});

test("an admin browses the panel and finds users", async ({ page }) => {
  test.slow();
  const { email, password } = await signUpVerified(page, "adm-yes");
  await signInWithTwoFactor(page, email, password);
  await grantAdmin(email);

  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Visão geral" })).toBeVisible();
  await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link", { name: "Usuários" }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);
  await page.getByLabel("Buscar registros").fill(email);
  await expect(page.getByRole("cell", { name: email })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "1 registro" })).toBeVisible();

  await page.goto("/en/admin/examples/form");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Enter a valid email.")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 800 });
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "States" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "States" })).toBeVisible();
});

test("in production, an admin session without a second factor is blocked", async ({ page }) => {
  test.skip(!process.env.CI, "the second factor is only required in production builds");
  const { email } = await signUpVerified(page, "adm-1fa");
  await grantAdmin(email);
  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { name: "Segundo fator obrigatório" })).toBeVisible();
  await expect(page.getByRole("cell", { name: email })).toHaveCount(0);
});

test("an admin session with one factor cannot add a passkey or read the second factor", async ({ page }) => {
  const { email, password } = await signUpVerified(page, "adm-guard");
  await grantAdmin(email);
  const passkey = await page.request.get("/api/auth/passkey/generate-register-options");
  expect(passkey.status()).toBe(403);
  for (const path of ["generate-backup-codes", "get-totp-uri", "disable"]) {
    const res = await page.request.post(`/api/auth/two-factor/${path}`, { data: { password }, headers: ORIGIN });
    expect(res.status(), path).toBe(403);
  }
});
