"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { authClient } from "../client";
import { CodeInput } from "./code-input";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthSubmit } from "./use-auth-submit";

type Setup = { totpURI: string; backupCodes: string[] };

export function TwoFactorSettings() {
  const t = useTranslations("auth");
  const { data: session, refetch } = authClient.useSession();
  const { pending, error, run } = useAuthSubmit();
  const [setup, setSetup] = useState<Setup | null>(null);
  const enabled = Boolean(session?.user.twoFactorEnabled);

  async function onPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    if (enabled) {
      if (await run(() => authClient.twoFactor.disable({ password }))) {
        toast.success(t("security.twoFactor.disabledToast"));
        refetch();
      }
      return;
    }
    const data = await run(() => authClient.twoFactor.enable({ password }));
    if (data?.method === "totp") setSetup(data);
  }

  async function onVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code"));
    if (await run(() => authClient.twoFactor.verifyTotp({ code }))) {
      setSetup(null);
      toast.success(t("security.twoFactor.enabledToast"));
      refetch();
    }
  }

  if (setup) {
    const secret = new URL(setup.totpURI).searchParams.get("secret") ?? "";
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm">{t("security.twoFactor.scan")}</p>
        <div className="w-fit rounded-lg bg-white p-3">
          <QRCode value={setup.totpURI} size={160} />
        </div>
        <p className="text-muted-foreground text-sm">
          {t("security.twoFactor.secret")} <code data-testid="totp-secret">{secret}</code>
        </p>
        <div className="text-sm">
          <p className="font-medium">{t("security.twoFactor.backupCodes")}</p>
          <ul className="mt-1 grid grid-cols-2 gap-1 font-mono">
            {setup.backupCodes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
        </div>
        <form onSubmit={onVerify}>
          <FieldGroup>
            <Field>
              <FieldLabel>{t("security.twoFactor.verifyLabel")}</FieldLabel>
              <CodeInput name="code" label={t("security.twoFactor.verifyLabel")} />
            </Field>
            <FormError error={error} />
            <Button type="submit" disabled={pending} className="self-start">
              {t("security.twoFactor.verify")}
            </Button>
          </FieldGroup>
        </form>
      </div>
    );
  }

  return (
    <form onSubmit={onPassword}>
      <FieldGroup>
        <Badge variant={enabled ? "default" : "secondary"}>
          {enabled ? t("security.twoFactor.on") : t("security.twoFactor.off")}
        </Badge>
        <TextField
          name="password"
          type="password"
          id="two-factor-password"
          label={t("security.twoFactor.passwordLabel")}
          autoComplete="current-password"
        />
        <FormError error={error} />
        <Button type="submit" variant={enabled ? "destructive" : "default"} disabled={pending} className="self-start">
          {enabled ? t("security.twoFactor.disable") : t("security.twoFactor.enable")}
        </Button>
      </FieldGroup>
    </form>
  );
}
