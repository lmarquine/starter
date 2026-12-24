import { AlertCircle, AlertTriangle, CheckCircle2, Inbox, Info } from "lucide-react";
import type * as React from "react";
import { cn } from "@/shared/lib/utils";
export type AlertTone = "info" | "success" | "warning" | "danger";
export function Alert({
  tone = "info",
  title,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & { tone?: AlertTone; title: string }) {
  const Icon = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: AlertCircle }[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("w2v-alert w2v-alert-" + tone, className)}
      {...props}
    >
      <Icon size={19} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="w2v-empty">
      <div className="w2v-empty-icon">
        <Icon size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
