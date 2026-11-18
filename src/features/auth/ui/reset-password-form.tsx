"use client";
import { useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { authClient } from "../client";
import { PASSWORD_MIN_LENGTH } from "../domain/schemas";
import { AuthCard } from "./auth-card";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { searchParam } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { pending, error, setError, run } = useAuthSubmit();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // better-auth redirects here with ?token=… (or ?error=INVALID_TOKEN for a bad/expired link).
    const token = searchParam("token");
    if (!token) return setError("invalidToken");
    const newPassword = String(new FormData(e.currentTarget).get("password"));
    if (await run(() => authClient.resetPassword({ newPassword, token }))) {
      toast.success(t("resetPassword.success"));
      router.push("/sign-in");
    }
  }

  return (
    <AuthCard title={t("resetPassword.title")} description={t("resetPassword.description")}>
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <TextField
            name="password"
            type="password"
            label={t("fields.newPassword")}
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            description={t("signUp.passwordHint", { min: PASSWORD_MIN_LENGTH })}
          />
          <FormError error={error} />
          <Button type="submit" disabled={pending}>
            {t("resetPassword.submit")}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
