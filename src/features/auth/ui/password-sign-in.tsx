"use client";
import { useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { authClient } from "../client";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function PasswordSignIn() {
  const t = useTranslations("auth");
  const { pending, error, run } = useAuthSubmit();
  const { nextURL, goNext } = useAuthNav();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = await run(() =>
      authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
        callbackURL: nextURL(), // used by the verification email sent to unverified users
      }),
    );
    // With 2FA on, the twoFactorClient plugin already redirected to /two-factor.
    if (data && !("twoFactorRedirect" in data && data.twoFactorRedirect)) goNext();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <TextField name="email" type="email" label={t("fields.email")} autoComplete="username webauthn" />
        <TextField name="password" type="password" label={t("fields.password")} autoComplete="current-password" />
        <FormError error={error} />
        <Button type="submit" disabled={pending}>
          {t("signIn.submit")}
        </Button>
        <Link
          href="/forgot-password"
          className="text-center text-muted-foreground text-sm underline-offset-4 hover:underline"
        >
          {t("signIn.forgotPassword")}
        </Link>
      </FieldGroup>
    </form>
  );
}
