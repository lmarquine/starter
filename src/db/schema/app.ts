import { index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

// LGPD: proof of which document version each user accepted and when.
export const consent = pgTable(
  "consent",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    document: text("document", { enum: ["terms", "privacy"] }).notNull(),
    version: text("version").notNull(),
    acceptedAt: timestamp("accepted_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("consent_user_doc_version_idx").on(t.userId, t.document, t.version)],
);

// Woovi Pix charges. Paid charges grant a time-boxed row in `subscription`.
// No FK to user on purpose: payment records are kept after account deletion (fiscal retention).
export const pixCharge = pgTable(
  "pix_charge",
  {
    correlationId: text("correlation_id").primaryKey(),
    userId: text("user_id").notNull(),
    plan: text("plan").notNull(),
    valueCents: integer("value_cents").notNull(),
    status: text("status", { enum: ["pending", "paid", "expired"] })
      .default("pending")
      .notNull(),
    brCode: text("br_code").notNull(),
    qrCodeImage: text("qr_code_image").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    paidAt: timestamp("paid_at"),
  },
  (t) => [index("pix_charge_user_idx").on(t.userId)],
);
