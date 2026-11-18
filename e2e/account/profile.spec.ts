import { expect, type Page, test } from "@playwright/test";
import { signUpVerified } from "../support/auth";
import { skipCookieBanner } from "./consent";

test.beforeEach(({ page }) => skipCookieBanner(page));

// Handlers only exist after hydration; acting earlier would submit/select into a dead form.
const openAccount = async (page: Page) => {
  await page.goto("/account");
  await page.waitForLoadState("networkidle");
};

test("edits the display name", async ({ page }) => {
  await signUpVerified(page, "acct-name");
  await openAccount(page);
  const name = page.getByLabel("Nome", { exact: true });
  await name.fill("Nome Editado");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByText("Perfil atualizado.")).toBeVisible();
  await page.reload();
  await expect(name).toHaveValue("Nome Editado");
});

test("uploads an avatar and renders it", async ({ page }) => {
  await signUpVerified(page, "acct-avatar");
  await openAccount(page);
  await page.locator('input[type="file"]').setInputFiles("e2e/fixtures/avatar.png");
  await expect(page.getByText("Foto atualizada.")).toBeVisible();

  await page.reload();
  const img = page.getByRole("img", { name: "Sua foto de perfil" });
  await expect(img).toHaveAttribute("src", /^\/api\/avatars\/[^/?]+\?v=\d+$/);
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(8);
});
