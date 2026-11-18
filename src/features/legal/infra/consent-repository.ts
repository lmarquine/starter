import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { consent } from "@/db/schema";
import { LEGAL_VERSIONS, type LegalDocument } from "../domain/legal-versions";

// biome-ignore lint/suspicious/noExplicitAny: accepts any drizzle pg db (app client or test container)
type AnyPgDb = PgDatabase<PgQueryResultHKT, any>;

export function createConsentRepository(db: AnyPgDb) {
  return {
    async recordCurrent(userId: string): Promise<void> {
      const rows = (Object.keys(LEGAL_VERSIONS) as LegalDocument[]).map((document) => ({
        id: crypto.randomUUID(),
        userId,
        document,
        version: LEGAL_VERSIONS[document],
      }));
      await db.insert(consent).values(rows).onConflictDoNothing();
    },
    listForUser(userId: string) {
      return db.select().from(consent).where(eq(consent.userId, userId));
    },
  };
}

export type ConsentRepository = ReturnType<typeof createConsentRepository>;
