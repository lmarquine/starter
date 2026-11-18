import { test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { expect, expectSignedIn, signOutLocally, totpCode } from "../support/auth-ui/helpers";

test("enable TOTP 2FA in account settings, then sign-in requires the TOTP code", async ({ page }) => {
  test.slow();
  const { email, password } = await signUpVerified(page, "ui-2fa");

  await page.goto("/account");
  const main = page.getByRole("main");
  await main.getByLabel("Confirme sua senha").fill(password);
  await main.getByRole("button", { name: "Ativar 2FA" }).click();
  const secret = (await main.getByTestId("totp-secret").textContent()) ?? "";
  expect(secret).toMatch(/^[A-Z2-7]+=*$/);
  await main.getByLabel("Código de 6 dígitos do aplicativo").fill(totpCode(secret));
  await main.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(main.getByText("Ativada", { exact: true })).toBeVisible();

  await signOutLocally(page);
  await page.goto("/sign-in");
  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("tabpanel").getByLabel("Senha", { exact: true }).fill(password);
  await main.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/two-factor$/);

  await main.getByLabel("Código do aplicativo autenticador").fill(totpCode(secret));
  await main.getByRole("button", { name: "Verificar" }).click();
  await expectSignedIn(page, email);
});
