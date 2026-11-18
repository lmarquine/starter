"use client";
import { KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/shared/ui/button";
import { authClient } from "../client";
import { FormError } from "./form-error";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

export function PasskeySignIn() {
  const t = useTranslations("auth.signIn");
  const { pending, error, run } = useAuthSubmit();
  const { goNext } = useAuthNav();

  // Conditional UI: offer saved passkeys in the email field's autofill (inputs use autoComplete="username webauthn").
  // biome-ignore lint/correctness/useExhaustiveDependencies: start the autofill ceremony once per mount.
  useEffect(() => {
    void window.PublicKeyCredential?.isConditionalMediationAvailable?.().then(async (available) => {
      if (!available) return;
      const res = await authClient.signIn.passkey({ autoFill: true });
      if (res.data) goNext();
    });
  }, []);

  async function onClick() {
    if (await run(() => authClient.signIn.passkey())) goNext();
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" onClick={onClick} disabled={pending}>
        <KeyRound />
        {t("passkey")}
      </Button>
      <FormError error={error} />
    </div>
  );
}
