import type { Page } from "@playwright/test";
import { extractLink, uniqueEmail, waitForEmail } from "./mailpit";

export const TEST_PASSWORD = "Senha-forte-123";
const ORIGIN = { origin: "http://localhost:3010" };

/** Creates a verified user via the API and leaves `page` signed in (page.request shares the browser cookie jar). */
export async function signUpVerified(page: Page, tag: string): Promise<{ email: string; password: string }> {
  const email = uniqueEmail(tag);
  const res = await page.request.post("/api/auth/sign-up/email", {
    data: { name: "E2E User", email, password: TEST_PASSWORD, acceptTerms: true },
    headers: ORIGIN,
  });
  if (!res.ok()) throw new Error(`sign-up failed: ${res.status()} ${await res.text()}`);
  const { text } = await waitForEmail(email, "Confirme seu e-mail");
  await page.request.get(extractLink(text), { maxRedirects: 0 }); // verifies + auto sign-in
  return { email, password: TEST_PASSWORD };
}

export async function signInApi(page: Page, email: string, password = TEST_PASSWORD): Promise<void> {
  const res = await page.request.post("/api/auth/sign-in/email", { data: { email, password }, headers: ORIGIN });
  if (!res.ok()) throw new Error(`sign-in failed: ${res.status()} ${await res.text()}`);
}
