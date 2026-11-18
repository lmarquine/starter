"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { authClient } from "../client";
import { AuthCard } from "./auth-card";
import { CodeInput } from "./code-input";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

type Method = "totp" | "backup" | "email";

export function TwoFactorForm() {
  const t = useTranslations("auth");
  const { goNext } = useAuthNav();
  const { pending, error, run } = useAuthSubmit();
  const [emailSent, setEmailSent] = useState(false);

  const verify = (method: Method) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code"));
    const call = {
      totp: () => authClient.twoFactor.verifyTotp({ code }),
      backup: () => authClient.twoFactor.verifyBackupCode({ code }),
      email: () => authClient.twoFactor.verifyOtp({ code }),
    }[method];
    if (await run(call)) goNext();
  };

  async function sendEmail() {
    setEmailSent(Boolean(await run(() => authClient.twoFactor.sendOtp())));
  }

  const submit = (
    <>
      <FormError error={error} />
      <Button type="submit" disabled={pending}>
        {t("twoFactor.verify")}
      </Button>
    </>
  );

  return (
    <AuthCard title={t("twoFactor.title")} description={t("twoFactor.description")}>
      <Tabs defaultValue="totp">
        <TabsList className="w-full">
          <TabsTrigger value="totp">{t("twoFactor.tabs.totp")}</TabsTrigger>
          <TabsTrigger value="backup">{t("twoFactor.tabs.backup")}</TabsTrigger>
          <TabsTrigger value="email">{t("twoFactor.tabs.email")}</TabsTrigger>
        </TabsList>
        <TabsContent value="totp" className="pt-3">
          <form onSubmit={verify("totp")}>
            <FieldGroup>
              <Field>
                <FieldLabel>{t("twoFactor.totpLabel")}</FieldLabel>
                <CodeInput name="code" label={t("twoFactor.totpLabel")} />
              </Field>
              {submit}
            </FieldGroup>
          </form>
        </TabsContent>
        <TabsContent value="backup" className="pt-3">
          <form onSubmit={verify("backup")}>
            <FieldGroup>
              <TextField name="code" label={t("twoFactor.backupLabel")} autoComplete="off" />
              {submit}
            </FieldGroup>
          </form>
        </TabsContent>
        <TabsContent value="email" className="pt-3">
          {emailSent ? (
            <form onSubmit={verify("email")}>
              <FieldGroup>
                <Field>
                  <FieldLabel>{t("twoFactor.emailLabel")}</FieldLabel>
                  <CodeInput name="code" label={t("twoFactor.emailLabel")} />
                </Field>
                {submit}
              </FieldGroup>
            </form>
          ) : (
            <FieldGroup>
              <FormError error={error} />
              <Button type="button" variant="outline" onClick={sendEmail} disabled={pending}>
                {t("twoFactor.sendEmail")}
              </Button>
            </FieldGroup>
          )}
        </TabsContent>
      </Tabs>
    </AuthCard>
  );
}
