"use client";
import { useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { authClient } from "../client";
import { PASSWORD_MIN_LENGTH } from "../domain/schemas";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthSubmit } from "./use-auth-submit";

export function ChangePasswordForm() {
  const t = useTranslations("auth");
  const { pending, error, run } = useAuthSubmit();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const data = await run(() =>
      authClient.changePassword({
        currentPassword: String(form.get("currentPassword")),
        newPassword: String(form.get("newPassword")),
        revokeOtherSessions: true,
      }),
    );
    if (data) {
      formEl.reset();
      toast.success(t("security.password.success"));
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <TextField
          name="currentPassword"
          type="password"
          label={t("security.password.current")}
          autoComplete="current-password"
        />
        <TextField
          name="newPassword"
          type="password"
          label={t("fields.newPassword")}
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          description={t("signUp.passwordHint", { min: PASSWORD_MIN_LENGTH })}
        />
        <FormError error={error} />
        <Button type="submit" disabled={pending} className="self-start">
          {t("security.password.submit")}
        </Button>
      </FieldGroup>
    </form>
  );
}
