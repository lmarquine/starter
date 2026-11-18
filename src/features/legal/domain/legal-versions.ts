// Bump when the document text changes; users accept the new version on next sign-up/consent.
export const LEGAL_VERSIONS = { terms: "2026-11-17", privacy: "2026-11-17" } as const;
export type LegalDocument = keyof typeof LEGAL_VERSIONS;
