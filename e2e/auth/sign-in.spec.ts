import { test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { expect, expectSignedIn, signOutLocally } from "../support/auth-ui/helpers";
import { extractCode, extractLink, waitForEmail } from "../support/mailpit";

test("sign-in with email and password", async ({ page }) => {
  test.slow();
  const { email, password } = await signUpVerified(page, "ui-password");
  await signOutLocally(page);

  await page.goto("/sign-in");
  const main = page.getByRole("main");
  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("tabpanel").getByLabel("Senha", { exact: true }).fill("senha-errada-123");
  await main.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(main.getByText("E-mail ou senha incorretos.")).toBeVisible();

  await main.getByRole("tabpanel").getByLabel("Senha", { exact: true }).fill(password);
  await main.getByRole("button", { name: "Entrar", exact: true }).click();
  await expectSignedIn(page, email);
});

test("sign-in with a magic link", async ({ page }) => {
  test.slow();
  const { email } = await signUpVerified(page, "ui-magic");
  await signOutLocally(page);

  await page.goto("/sign-in");
  const main = page.getByRole("main");
  await main.getByRole("tab", { name: "Link mágico" }).click();
  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("button", { name: "Enviar link de acesso" }).click();
  await expect(main.getByText("Enviamos um link de acesso")).toBeVisible();

  const { text } = await waitForEmail(email, "Seu link de acesso");
  await page.goto(extractLink(text));
  await expectSignedIn(page, email);
});

test("sign-in with an email OTP code", async ({ page }) => {
  test.slow();
  const { email } = await signUpVerified(page, "ui-otp");
  await signOutLocally(page);

  await page.goto("/sign-in");
  const main = page.getByRole("main");
  await main.getByRole("tab", { name: "Código" }).click();
  await main.getByLabel("E-mail").fill(email);
  await main.getByRole("button", { name: "Enviar código" }).click();

  const { text } = await waitForEmail(email, "Seu código de verificação");
  await main.getByRole("tabpanel").getByLabel("Código", { exact: true }).fill(extractCode(text));
  await main.getByRole("button", { name: "Entrar com código" }).click();
  await expectSignedIn(page, email);
});
