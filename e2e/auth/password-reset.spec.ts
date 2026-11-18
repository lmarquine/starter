import { test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { expect, expectSignedIn, signOutLocally } from "../support/auth-ui/helpers";
import { extractLink, waitForEmail } from "../support/mailpit";

test("forgot password → email link → reset → sign in with the new password", async ({ page }) => {
  test.slow();
  const { email } = await signUpVerified(page, "ui-reset");
  await signOutLocally(page);
  const newPassword = "Nova-senha-forte-456";

  await page.goto("/forgot-password");
  const main = page.getByRole("main");
  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("button", { name: "Enviar link" }).click();
  await expect(main.getByText("você receberá um link")).toBeVisible();

  const { text } = await waitForEmail(email, "Redefinir sua senha");
  await page.goto(extractLink(text));
  await expect(page).toHaveURL(/\/reset-password\?token=/);
  await main.getByLabel("Nova senha").fill(newPassword);
  await main.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);

  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("tabpanel").getByLabel("Senha", { exact: true }).fill(newPassword);
  await main.getByRole("button", { name: "Entrar", exact: true }).click();
  await expectSignedIn(page, email);
});
