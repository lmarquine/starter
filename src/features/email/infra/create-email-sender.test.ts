import { describe, expect, it } from "vitest";
import { createEmailSender } from "./create-email-sender";

describe("createEmailSender", () => {
  it("returns the smtp adapter for EMAIL_PROVIDER=smtp", () => {
    const sender = createEmailSender({
      EMAIL_PROVIDER: "smtp",
      EMAIL_FROM: "a@b.c",
      SMTP_URL: "smtp://localhost:1025",
    });
    expect(sender.name).toBe("smtp");
  });

  it("returns the resend adapter for EMAIL_PROVIDER=resend", () => {
    const sender = createEmailSender({ EMAIL_PROVIDER: "resend", EMAIL_FROM: "a@b.c", RESEND_API_KEY: "re_test" });
    expect(sender.name).toBe("resend");
  });

  it("returns the ses adapter for EMAIL_PROVIDER=ses", () => {
    const sender = createEmailSender({
      EMAIL_PROVIDER: "ses",
      EMAIL_FROM: "a@b.c",
      AWS_SES_REGION: "us-east-1",
      AWS_SES_ACCESS_KEY_ID: "k",
      AWS_SES_SECRET_ACCESS_KEY: "s",
    });
    expect(sender.name).toBe("ses");
  });

  it("fails fast when the selected provider is missing credentials", () => {
    expect(() => createEmailSender({ EMAIL_PROVIDER: "resend", EMAIL_FROM: "a@b.c" })).toThrow(/RESEND_API_KEY/);
    expect(() => createEmailSender({ EMAIL_PROVIDER: "ses", EMAIL_FROM: "a@b.c" })).toThrow(/AWS_SES/);
  });
});
