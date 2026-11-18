import { expect, test } from "@playwright/test";

test("home renders in pt-BR and en", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bem-vindo ao Starter");
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome to Starter");
});

test("protected pages redirect guests to sign-in", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount/);
});
