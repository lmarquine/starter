"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { authClient } from "../client";
import { AuthCard } from "./auth-card";
import { FormError } from "./form-error";
import { searchParam, useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function VerifyEmailNotice() {
  const t = useTranslations("auth.verifyEmail");
  const { pending, error, setError, run } = useAuthSubmit();
  const { localized } = useAuthNav();
  const [resent, setResent] = useState(false);

  async function resend() {
    const email = searchParam("email");
    if (!email) return setError("generic");
    const data = await run(() => authClient.sendVerificationEmail({ email, callbackURL: localized("/account") }));
    setResent(Boolean(data));
  }

  return (
    <AuthCard
      title={t("title")}
      description={t("description")}
      footer={<Link href="/sign-in">{t("backToSignIn")}</Link>}
    >
      <div className="flex flex-col gap-3">
        {resent ? (
          <output className="text-muted-foreground text-sm">{t("resent")}</output>
        ) : (
          <Button type="button" variant="outline" onClick={resend} disabled={pending}>
            {t("resend")}
          </Button>
        )}
        <FormError error={error} />
      </div>
    </AuthCard>
  );
}
