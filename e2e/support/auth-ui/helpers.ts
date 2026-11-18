import { expect as baseExpect, type Page } from "@playwright/test";
import { TOTP } from "otpauth";

/** The dev server compiles routes on first hit and renders slowly; 5s assertions flake there. */
export const expect = baseExpect.configure({ timeout: 20_000 });

/** Current 6-digit code for a base32 TOTP secret (same defaults as better-auth: SHA1, 6 digits, 30s). */
export const totpCode = (secret: string) => new TOTP({ secret }).generate();

export async function expectSignedIn(page: Page, email: string): Promise<void> {
  await expect(page).toHaveURL(/\/account$/);
  const session = await (await page.request.get("/api/auth/get-session")).json();
  expect(session?.user?.email).toBe(email);
}

/** Drops the session cookie so the next steps run as a guest. */
export const signOutLocally = (page: Page) => page.context().clearCookies();
