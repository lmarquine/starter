import { z } from "zod";
import type { PixGateway, PixStatus } from "../application/ports";

const chargeSchema = z.object({
  charge: z.object({
    correlationID: z.string(),
    status: z.string(),
    brCode: z.string().min(1),
    qrCodeImage: z.string().min(1),
    paidAt: z.coerce.date().nullish(),
  }),
});

// Woovi: ACTIVE (awaiting payment), COMPLETED (paid), EXPIRED.
const toStatus = (s: string): PixStatus => (s === "COMPLETED" ? "paid" : s === "EXPIRED" ? "expired" : "pending");

export function createWooviGateway(opts: { baseUrl: string; appId: string; fetch?: typeof fetch }): PixGateway {
  const doFetch = opts.fetch ?? fetch;
  const call = (path: string, init?: RequestInit) =>
    doFetch(new URL(path, opts.baseUrl), {
      ...init,
      headers: { Authorization: opts.appId, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

  return {
    async createCharge({ correlationId, valueCents, comment }) {
      const res = await call("/api/v1/charge", {
        method: "POST",
        body: JSON.stringify({ correlationID: correlationId, value: valueCents, comment }),
      });
      if (!res.ok) throw new Error(`Woovi create charge failed: ${res.status}`);
      const { charge } = chargeSchema.parse(await res.json());
      return { brCode: charge.brCode, qrCodeImage: charge.qrCodeImage };
    },

    async getCharge(correlationId) {
      const res = await call(`/api/v1/charge/${encodeURIComponent(correlationId)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Woovi get charge failed: ${res.status}`);
      const { charge } = chargeSchema.parse(await res.json());
      if (charge.correlationID !== correlationId) throw new Error("Woovi returned a different charge");
      return { status: toStatus(charge.status), paidAt: charge.paidAt ?? null };
    },
  };
}
