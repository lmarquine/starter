"use client";
import { useTranslations } from "next-intl";
import { FieldError } from "@/shared/ui/field";

export function FormError({ error }: { error: string | null }) {
  const t = useTranslations("auth.errors");
  return error ? <FieldError>{t(error)}</FieldError> : null;
}
