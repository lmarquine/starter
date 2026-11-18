"use client";
// Contract: rendered by the /account page (no props) inside its "Security" card. Owned by the auth feature.
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Separator } from "@/shared/ui/separator";
import { ChangePasswordForm } from "./change-password-form";
import { PasskeySettings } from "./passkey-settings";
import { TwoFactorSettings } from "./two-factor-settings";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function SecuritySettings() {
  const t = useTranslations("auth.security");
  return (
    <div className="flex flex-col gap-6">
      <Section title={t("password.title")} description={t("password.description")}>
        <ChangePasswordForm />
      </Section>
      <Separator />
      <Section title={t("twoFactor.title")} description={t("twoFactor.description")}>
        <TwoFactorSettings />
      </Section>
      <Separator />
      <Section title={t("passkeys.title")} description={t("passkeys.description")}>
        <PasskeySettings />
      </Section>
    </div>
  );
}
