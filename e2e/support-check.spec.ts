import { expect, test } from "@playwright/test";
import { signUpVerified } from "./support/auth";

test("signUpVerified leaves the page signed in", async ({ page }) => {
  await signUpVerified(page, "support");
  const session = await (await page.request.get("/api/auth/get-session")).json();
  expect(session?.user?.emailVerified).toBe(true);
});
