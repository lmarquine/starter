"use client";

import { useTranslations } from "next-intl";
import { OperationalState } from "@/shared/ds/patterns";

const STATES = ["loading", "empty", "no-results", "error", "offline", "forbidden", "success"] as const;

export function ExampleStates() {
  const t = useTranslations("admin.states");
  return (
    <div className="admin-kpis">
      {STATES.map((status) => (
        <OperationalState key={status} status={status} title={t(`${status}.title`)} description={t(`${status}.text`)} />
      ))}
    </div>
  );
}
