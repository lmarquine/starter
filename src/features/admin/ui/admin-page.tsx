import { locale as rootLocale } from "next/root-params";
import { getTranslations } from "next-intl/server";
import { type ReactNode, Suspense } from "react";
import { OperationalState } from "@/shared/ds/patterns";
import { requireAdmin } from "../access";

/**
 * Every admin page goes through here: it checks access (layouts do not re-run on navigation) and
 * keeps the request-time work behind the page's own Suspense boundary.
 */
export function AdminPage({ content }: { content: () => Promise<ReactNode> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Guarded content={content} />
    </Suspense>
  );
}

async function Loading() {
  const t = await getTranslations("admin.states.loading");
  return <OperationalState status="loading" title={t("title")} description={t("text")} />;
}

async function Guarded({ content }: { content: () => Promise<ReactNode> }) {
  await requireAdmin(await rootLocale());
  return content();
}
