import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription } from "@/shared/ui/alert";
import { LEGAL_VERSIONS, type LegalDocument as LegalDocumentKind } from "../domain/legal-versions";

interface Section {
  title: string;
  paragraphs: string[];
}

export async function LegalDocument({ document }: { document: LegalDocumentKind }) {
  const t = await getTranslations("legal");
  const sections = t.raw(`${document}.sections`) as Section[];
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-semibold text-3xl tracking-tight">{t(`${document}.title`)}</h1>
        <p className="text-muted-foreground text-sm">{t("version", { version: LEGAL_VERSIONS[document] })}</p>
      </header>
      <Alert>
        <AlertDescription>{t("reviewNotice")}</AlertDescription>
      </Alert>
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-2">
          <h2 className="font-medium text-lg">{section.title}</h2>
          {section.paragraphs.map((p) => (
            <p key={p} className="text-sm leading-relaxed">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}

export async function legalMetadata(document: LegalDocumentKind, locale: string) {
  const t = await getTranslations({ locale, namespace: "legal" });
  return { title: t(`${document}.title`) };
}
