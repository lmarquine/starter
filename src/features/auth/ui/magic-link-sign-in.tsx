"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { FieldGroup } from "@/shared/ui/field";
import { authClient } from "../client";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function MagicLinkSignIn() {
  const t = useTranslations("auth");
  const { pending, error, run } = useAuthSubmit();
  const { nextURL } = useAuthNav();
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));
    const data = await run(() => authClient.signIn.magicLink({ email, callbackURL: nextURL() }));
    setSent(Boolean(data));
  }

  if (sent) {
    return (
      <Alert>
        <AlertDescription>{t("signIn.magicLinkSent")}</AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <TextField name="email" type="email" label={t("fields.email")} autoComplete="username webauthn" />
        <FormError error={error} />
        <Button type="submit" disabled={pending}>
          {t("signIn.magicLinkSubmit")}
        </Button>
      </FieldGroup>
    </form>
  );
}
