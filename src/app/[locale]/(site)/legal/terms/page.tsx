import type { Metadata } from "next";
import { locale } from "next/root-params";
import { LegalDocument, legalMetadata } from "@/features/legal/ui/legal-document";

export async function generateMetadata(): Promise<Metadata> {
  return legalMetadata("terms", await locale());
}

export default function TermsPage() {
  return <LegalDocument document="terms" />;
}
