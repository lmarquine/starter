"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { z } from "zod";
import { Alert, Button, Field, Input, NativeSelect, Textarea } from "@/shared/ds/ui";

const schema = z.object({ name: z.string().trim().min(2), email: z.email(), plan: z.enum(["basic", "pro"]) });

/** Reference form. Nothing is sent: in a real screen, call a Server Action that validates the same schema. */
export function ExampleForm() {
  const t = useTranslations("admin.form");
  const [invalid, setInvalid] = useState<ReadonlySet<string>>(new Set());
  const [saved, setSaved] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setInvalid(new Set(result.error?.issues.map((i) => String(i.path[0]))));
    setSaved(result.success);
  };

  return (
    <form noValidate onSubmit={submit} className="admin-form">
      {saved && <Alert tone="success" title={t("saved")} />}
      <Field id="name" label={t("name")} required error={invalid.has("name") ? t("nameError") : undefined}>
        <Input name="name" />
      </Field>
      <Field id="email" label={t("email")} required error={invalid.has("email") ? t("emailError") : undefined}>
        <Input name="email" type="email" />
      </Field>
      <Field id="plan" label={t("plan")}>
        <NativeSelect name="plan">
          <option value="basic">{t("basic")}</option>
          <option value="pro">{t("pro")}</option>
        </NativeSelect>
      </Field>
      <Field id="notes" label={t("notes")} description={t("notesHint")}>
        <Textarea name="notes" maxLength={500} />
      </Field>
      <div>
        <Button type="submit">{t("submit")}</Button>
      </div>
    </form>
  );
}
