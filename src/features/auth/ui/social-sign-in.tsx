"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { authClient } from "../client";
import { useAuthNav } from "./use-auth-nav";

type Provider = "google" | "linkedin";

export function SocialSignIn({ providers }: { providers: Provider[] }) {
  const t = useTranslations("auth.signIn");
  const { nextURL } = useAuthNav();
  if (providers.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {providers.map((provider) => (
        <Button
          key={provider}
          type="button"
          variant="outline"
          onClick={() => authClient.signIn.social({ provider, callbackURL: nextURL() })}
        >
          {t(provider)}
        </Button>
      ))}
    </div>
  );
}
