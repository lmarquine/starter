"use client";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { authClient } from "@/features/auth/client";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/shared/ui/button";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

const nameSchema = z.string().trim().min(1).max(100);

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const t = useTranslations("account.profile");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = nameSchema.safeParse(new FormData(event.currentTarget).get("name"));
    if (!parsed.success) return setError(t("nameInvalid"));
    setError(null);
    setPending(true);
    const { error: apiError } = await authClient.updateUser({ name: parsed.data });
    setPending(false);
    if (apiError) return void toast.error(t("saveError"));
    toast.success(t("saved"));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field data-invalid={Boolean(error)}>
        <FieldLabel htmlFor="name">{t("name")}</FieldLabel>
        <Input id="name" name="name" defaultValue={name} maxLength={100} aria-invalid={Boolean(error)} required />
        <FieldError>{error}</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
        <Input id="email" value={email} readOnly disabled />
      </Field>
      <Button type="submit" className="self-start" disabled={pending}>
        {t("save")}
      </Button>
    </form>
  );
}
