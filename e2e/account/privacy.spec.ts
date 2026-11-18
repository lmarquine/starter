import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { extractLink, waitForEmail } from "../support/mailpit";
import { skipCookieBanner } from "./consent";

test.beforeEach(({ page }) => skipCookieBanner(page));

test("guests cannot export data", async ({ request }) => {
  expect((await request.get("/api/account/export")).status()).toBe(401);
});

test("downloads a data export without secrets", async ({ page }) => {
  const { email } = await signUpVerified(page, "acct-export");
  await page.goto("/account");
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Baixar meus dados" }).click();
  const json = await readFile(await (await download).path(), "utf8");

  expect(JSON.parse(json).profile.email).toBe(email);
  expect(json).not.toMatch(/password|token|secret/i);
});

test("deletes the account after email confirmation", async ({ page }) => {
  const { email, password } = await signUpVerified(page, "acct-delete");
  await page.goto("/account");
  await page.getByRole("button", { name: "Excluir minha conta" }).click();
  await page.getByRole("button", { name: "Enviar e-mail de confirmação" }).click();
  await expect(page.getByText("Confirme pelo seu e-mail")).toBeVisible();

  const { text } = await waitForEmail(email, "Confirme a exclusão da conta");
  await page.goto(extractLink(text));
  await expect(page).toHaveURL(/localhost:3010\/$/);

  expect(await (await page.request.get("/api/auth/get-session")).json()).toBeNull();
  const signIn = await page.request.post("/api/auth/sign-in/email", {
    data: { email, password },
    headers: { origin: "http://localhost:3010" },
  });
  expect(signIn.ok()).toBe(false);
});
