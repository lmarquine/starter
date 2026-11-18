import { test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { expect, expectSignedIn, signOutLocally } from "../support/auth-ui/helpers";

test("register a passkey in account settings, then sign in with it", async ({ page }) => {
  test.slow();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
    },
  });

  const { email } = await signUpVerified(page, "ui-passkey");
  await page.goto("/account");
  const main = page.getByRole("main");
  await expect(main.getByText("Nenhuma passkey cadastrada.")).toBeVisible();
  await main.getByRole("button", { name: "Adicionar passkey" }).click();
  await expect(main.getByRole("button", { name: "Renomear" })).toBeVisible();

  await signOutLocally(page);
  await page.goto("/sign-in");
  await main.getByRole("button", { name: "Entrar com passkey" }).click();
  await expectSignedIn(page, email);
});
