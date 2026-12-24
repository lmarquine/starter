import type * as React from "react";
import { cn } from "@/shared/lib/utils";
export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("w2v-card panel", className)} {...props} />;
}
export function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("w2v-card-header panel-head", className)} {...props} />;
}
export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("w2v-card-content panel-body", className)} {...props} />;
}
export function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 className={cn("w2v-card-title", className)} {...props} />;
}
export function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("w2v-muted", className)} {...props} />;
}
export function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("w2v-card-footer", className)} {...props} />;
}
