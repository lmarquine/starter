import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type * as React from "react";
import { cn } from "@/shared/lib/utils";
export const buttonVariants = cva("w2v-btn btn", {
  variants: {
    variant: {
      default: "w2v-btn-primary btn-primary",
      outline: "w2v-btn-outline btn-outline",
      ghost: "w2v-btn-ghost btn-ghost",
      destructive: "w2v-btn-danger btn-danger",
      secondary: "w2v-btn-secondary",
      link: "w2v-btn-link",
    },
    size: { default: "w2v-btn-md btn-md", sm: "w2v-btn-sm btn-sm", lg: "w2v-btn-lg", icon: "w2v-btn-icon btn-icon" },
  },
  defaultVariants: { variant: "default", size: "default" },
});
export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  type,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <button
      type={type ?? "button"}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="w2v-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
export function IconButton({
  label,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "aria-label"> & { label: string }) {
  return (
    <Button {...props} size="icon" aria-label={label}>
      {children}
    </Button>
  );
}
