"use client";
import type { ComponentProps } from "react";
import { Field, FieldDescription, FieldLabel } from "@/shared/ui/field";
import { Input } from "@/shared/ui/input";

type Props = ComponentProps<"input"> & { name: string; label: string; description?: string };

export function TextField({ label, description, id, ...input }: Props) {
  const inputId = id ?? input.name;
  return (
    <Field>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <Input id={inputId} required {...input} />
      {description && <FieldDescription>{description}</FieldDescription>}
    </Field>
  );
}
