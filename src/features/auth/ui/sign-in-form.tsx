"use client";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FieldSeparator } from "@/shared/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { AuthCard } from "./auth-card";
import { EmailOtpSignIn } from "./email-otp-sign-in";
import { LegalNotice } from "./legal-notice";
import { MagicLinkSignIn } from "./magic-link-sign-in";
import { PasskeySignIn } from "./passkey-sign-in";
import { PasswordSignIn } from "./password-sign-in";
import { SocialSignIn } from "./social-sign-in";

export function SignInForm({ google, linkedin }: { google: boolean; linkedin: boolean }) {
  const t = useTranslations("auth.signIn");
  const providers = [google && ("google" as const), linkedin && ("linkedin" as const)].filter((p) => p !== false);

  return (
    <AuthCard
      title={t("title")}
      description={t("description")}
      footer={
        <span>
          {t("noAccount")}{" "}
          <Link href="/sign-up" className="text-foreground underline-offset-4 hover:underline">
            {t("signUpLink")}
          </Link>
        </span>
      }
    >
      <div className="flex flex-col gap-5">
        <Tabs defaultValue="password">
          <TabsList className="w-full">
            <TabsTrigger value="password">{t("tabs.password")}</TabsTrigger>
            <TabsTrigger value="magic-link">{t("tabs.magicLink")}</TabsTrigger>
            <TabsTrigger value="code">{t("tabs.code")}</TabsTrigger>
          </TabsList>
          <TabsContent value="password" className="pt-3">
            <PasswordSignIn />
          </TabsContent>
          <TabsContent value="magic-link" className="pt-3">
            <MagicLinkSignIn />
          </TabsContent>
          <TabsContent value="code" className="pt-3">
            <EmailOtpSignIn />
          </TabsContent>
        </Tabs>
        <FieldSeparator>{t("or")}</FieldSeparator>
        <PasskeySignIn />
        <SocialSignIn providers={providers} />
        <LegalNotice />
      </div>
    </AuthCard>
  );
}
