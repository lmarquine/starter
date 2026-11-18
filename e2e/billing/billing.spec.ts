import { expect, test } from "@playwright/test";
import { signUpVerified } from "../support/auth";

// Runs without Stripe/Woovi credentials (local + CI default): both providers must degrade gracefully.
test("guest is redirected from billing and blocked from the pix status API", async ({ page, request }) => {
  await page.goto("/billing");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fbilling/);
  expect((await request.get("/api/billing/pix/anything")).status()).toBe(401);
});

// One sign-up only: auth endpoints are rate limited.
test("signed-in user sees the free plan and unavailable payment methods", async ({ page }) => {
  await signUpVerified(page, "billing");
  await page.goto("/billing");

  await expect(page.getByRole("heading", { level: 1, name: "Assinatura" })).toBeVisible();
  await expect(page.getByTestId("plan-badge")).toHaveText("Gratuito");
  await expect(page.getByText("Forma de pagamento indisponível no momento.")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Assinar com cartão" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pagar com Pix" })).toHaveCount(0);

  await page.goto("/en/billing");
  await expect(page.getByRole("heading", { level: 1, name: "Subscription" })).toBeVisible();
  await expect(page.getByTestId("plan-badge")).toHaveText("Free");

  // A charge id that is not the user's is indistinguishable from a missing one.
  expect((await page.request.get("/api/billing/pix/not-mine")).status()).toBe(404);
});
