export type PixStatus = "pending" | "paid" | "expired";

export interface PixChargeRecord {
  correlationId: string;
  userId: string;
  plan: string;
  valueCents: number;
  status: PixStatus;
  brCode: string;
  qrCodeImage: string;
  createdAt: Date;
  paidAt: Date | null;
}

/** Pix provider (Woovi). Implementations must validate the provider's responses. */
export interface PixGateway {
  createCharge(input: {
    correlationId: string;
    valueCents: number;
    comment: string;
  }): Promise<{ brCode: string; qrCodeImage: string }>;
  /** null when the provider does not know the charge. */
  getCharge(correlationId: string): Promise<{ status: PixStatus; paidAt: Date | null } | null>;
}

export interface BillingRepository {
  insertPixCharge(charge: Omit<PixChargeRecord, "status" | "createdAt" | "paidAt">): Promise<void>;
  findPixCharge(correlationId: string): Promise<PixChargeRecord | null>;
  /** Atomically marks a non-paid charge as paid and grants access. false when it was already paid. */
  markPaidAndGrant(correlationId: string, paidAt: Date, days: number): Promise<boolean>;
  markExpired(correlationId: string): Promise<void>;
}
