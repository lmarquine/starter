"use client";
import * as React from "react";
import { cn } from "@/shared/lib/utils";
export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("w2v-label", className)} {...props} />;
}
export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("w2v-input", className)} {...props} />;
}
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn("w2v-input w2v-textarea", className)} {...props} />;
}
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn("w2v-input", className)} {...props} />;
}
export function Field({
  id,
  label,
  description,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: React.ReactElement<Record<string, unknown>>;
}) {
  const ids = [description ? id + "-description" : null, error ? id + "-error" : null].filter(Boolean).join(" ");
  return (
    <div className="w2v-field">
      <Label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </Label>
      {React.cloneElement(children, {
        id,
        required: required || undefined,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": ids || undefined,
      })}
      {description && (
        <p id={id + "-description"} className="w2v-muted">
          {description}
        </p>
      )}
      {error && (
        <p id={id + "-error"} role="alert" className="w2v-error">
          {error}
        </p>
      )}
    </div>
  );
}
