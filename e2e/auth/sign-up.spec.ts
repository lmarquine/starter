import { test } from "@playwright/test";
import { TEST_PASSWORD } from "../support/auth";
import { expect, expectSignedIn } from "../support/auth-ui/helpers";
import { extractLink, uniqueEmail, waitForEmail } from "../support/mailpit";

test("sign-up via UI requires terms, sends verification email and signs the user in", async ({ page }) => {
  test.slow();
  const email = uniqueEmail("ui-signup");
  await page.goto("/sign-up");
  const main = page.getByRole("main");
  await main.getByLabel("Nome").fill("Ana E2E");
  await main.getByLabel("E-mail").fill(email);
  await main.getByLabel("Senha", { exact: true }).fill(TEST_PASSWORD);

  await main.getByRole("button", { name: "Criar conta" }).click();
  await expect(main.getByText("Você precisa aceitar os Termos")).toBeVisible();

  await main.getByRole("checkbox").click();
  await main.getByRole("button", { name: "Criar conta" }).click();
  await expect(page).toHaveURL(/\/verify-email\?email=/);
  await expect(main.getByRole("heading", { name: "Confirme seu e-mail" })).toBeVisible();

  const { text } = await waitForEmail(email, "Confirme seu e-mail");
  await page.goto(extractLink(text));
  await expectSignedIn(page, email);
});
