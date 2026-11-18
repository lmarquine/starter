"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { authClient } from "../client";
import { CodeInput } from "./code-input";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function EmailOtpSignIn() {
  const t = useTranslations("auth");
  const { pending, error, run } = useAuthSubmit();
  const { goNext } = useAuthNav();
  const [email, setEmail] = useState<string | null>(null);

  async function sendCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("email"));
    const data = await run(() => authClient.emailOtp.sendVerificationOtp({ email: value, type: "sign-in" }));
    if (data) setEmail(value);
  }

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const otp = String(new FormData(e.currentTarget).get("otp"));
    if (email && (await run(() => authClient.signIn.emailOtp({ email, otp })))) goNext();
  }

  if (!email) {
    return (
      <form onSubmit={sendCode}>
        <FieldGroup>
          <TextField name="email" type="email" label={t("fields.email")} autoComplete="username webauthn" />
          <FormError error={error} />
          <Button type="submit" disabled={pending}>
            {t("signIn.codeSend")}
          </Button>
        </FieldGroup>
      </form>
    );
  }

  return (
    <form onSubmit={verify}>
      <FieldGroup>
        <Field>
          <FieldLabel>{t("fields.code")}</FieldLabel>
          <CodeInput name="otp" label={t("fields.code")} />
          <FieldDescription>{t("signIn.codeSent", { email })}</FieldDescription>
        </Field>
        <FormError error={error} />
        <Button type="submit" disabled={pending}>
          {t("signIn.codeSubmit")}
        </Button>
      </FieldGroup>
    </form>
  );
}
