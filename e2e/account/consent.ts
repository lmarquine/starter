import type { Page } from "@playwright/test";

/** Pre-dismisses the cookie banner so it doesn't cover the page. */
export const skipCookieBanner = (page: Page) =>
  page.addInitScript(() =>
    localStorage.setItem("cookie-consent-v1", JSON.stringify({ state: { choice: "essential" }, version: 0 })),
  );
