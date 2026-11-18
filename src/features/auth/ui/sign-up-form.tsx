"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/shared/ui/field";
import { authClient } from "../client";
import { PASSWORD_MIN_LENGTH, signUpSchema } from "../domain/schemas";
import { AuthCard } from "./auth-card";
import { FormError } from "./form-error";
import { TextField } from "./text-field";
import { useAuthNav } from "./use-auth-nav";
import { useAuthSubmit } from "./use-auth-submit";

const linkClass = "underline underline-offset-4 hover:text-foreground";

export function SignUpForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { nextURL } = useAuthNav();
  const { pending, error, setError, run } = useAuthSubmit();
  const [acceptTerms, setAcceptTerms] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = signUpSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      acceptTerms,
    });
    if (!parsed.success) {
      setError(acceptTerms ? "generic" : "termsRequired");
      return;
    }
    const { acceptTerms: accepted, ...body } = parsed.data;
    // acceptTerms is not a user field, so it rides in the raw body (checked by the server's sign-up hook).
    const data = await run(() =>
      authClient.signUp.email({ ...body, callbackURL: nextURL(), fetchOptions: { body: { acceptTerms: accepted } } }),
    );
    if (data) router.push(`/verify-email?email=${encodeURIComponent(body.email)}`);
  }

  return (
    <AuthCard
      title={t("signUp.title")}
      description={t("signUp.description")}
      footer={
        <span>
          {t("signUp.haveAccount")}{" "}
          <Link href="/sign-in" className="text-foreground underline-offset-4 hover:underline">
            {t("signUp.signInLink")}
          </Link>
        </span>
      }
    >
      <form onSubmit={onSubmit}>
        <FieldGroup>
          <TextField name="name" label={t("fields.name")} autoComplete="name" />
          <TextField name="email" type="email" label={t("fields.email")} autoComplete="email" />
          <TextField
            name="password"
            type="password"
            label={t("fields.password")}
            autoComplete="new-password"
            minLength={PASSWORD_MIN_LENGTH}
            description={t("signUp.passwordHint", { min: PASSWORD_MIN_LENGTH })}
          />
          <Field orientation="horizontal">
            <Checkbox id="acceptTerms" checked={acceptTerms} onCheckedChange={(checked) => setAcceptTerms(checked)} />
            <FieldLabel htmlFor="acceptTerms" className="inline font-normal">
              {t.rich("signUp.terms", {
                terms: (chunks) => (
                  <Link href="/legal/terms" className={linkClass}>
                    {chunks}
                  </Link>
                ),
                privacy: (chunks) => (
                  <Link href="/legal/privacy" className={linkClass}>
                    {chunks}
                  </Link>
                ),
              })}
            </FieldLabel>
          </Field>
          <FormError error={error} />
          <Button type="submit" disabled={pending}>
            {t("signUp.submit")}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
