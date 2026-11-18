import { beforeEach, describe, expect, it } from "vitest";
import { useCookieConsent } from "./cookie-consent-store";

describe("cookie consent store", () => {
  beforeEach(() => useCookieConsent.setState({ choice: null }));

  it("starts undecided", () => {
    expect(useCookieConsent.getState().choice).toBeNull();
  });

  it("records the user's choice", () => {
    useCookieConsent.getState().decide("essential");
    expect(useCookieConsent.getState().choice).toBe("essential");
  });
});
