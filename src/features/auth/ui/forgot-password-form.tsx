"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { authClient } from "../client";
import { AuthCard } from "./auth-card";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const { pending, error, run } = useAuthSubmit();
  const { localized } = useAuthNav();
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    const data = await run(() => authClient.requestPasswordReset({ email, redirectTo: localized("/reset-password") }));
    setSent(Boolean(data));
  }

  return (
    <AuthCard
      title={t("forgotPassword.title")}
      description={t("forgotPassword.description")}
      footer={<Link href="/sign-in">{t("verifyEmail.backToSignIn")}</Link>}
    >
      {sent ? (
        <Alert>
          <AlertDescription>{t("forgotPassword.sent")}</AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={onSubmit}>
          <FieldGroup>
            <TextField name="email" type="email" label={t("fields.email")} autoComplete="email" />
            <FormError error={error} />
            <Button type="submit" disabled={pending}>
              {t("forgotPassword.submit")}
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthCard>
  );
}
