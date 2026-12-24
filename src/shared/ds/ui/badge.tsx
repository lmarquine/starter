import { cn } from "@/shared/lib/utils";
export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";
export function Badge({
  children,
  tone = "neutral",
  className,
  dot = true,
  ...props
}: React.ComponentProps<"span"> & { tone?: BadgeTone; dot?: boolean }) {
  const t = tone;
  return (
    <span className={cn("w2v-badge badge w2v-badge-" + t, t, className)} {...props}>
      {dot && <span aria-hidden="true" />}
      {children}
    </span>
  );
}
