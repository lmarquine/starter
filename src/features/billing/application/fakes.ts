import type { BillingRepository, PixChargeRecord, PixGateway, PixStatus } from "./ports";

/** In-memory test doubles for the billing ports. */
export function fakeGateway() {
  const remote = new Map<string, { status: PixStatus; paidAt: Date | null }>();
  const created: { correlationId: string; valueCents: number; comment: string }[] = [];
  const lookups: string[] = [];
  const gateway: PixGateway & { remote: typeof remote; created: typeof created; lookups: string[] } = {
    remote,
    created,
    lookups,
    async createCharge(input) {
      created.push(input);
      remote.set(input.correlationId, { status: "pending", paidAt: null });
      return { brCode: `br-${input.correlationId}`, qrCodeImage: `qr-${input.correlationId}` };
    },
    async getCharge(id) {
      lookups.push(id);
      return remote.get(id) ?? null;
    },
  };
  return gateway;
}

export function fakeRepo() {
  const charges = new Map<string, PixChargeRecord>();
  const grants: { correlationId: string; paidAt: Date; days: number }[] = [];
  const repo: BillingRepository & { charges: typeof charges; grants: typeof grants } = {
    charges,
    grants,
    async insertPixCharge(c) {
      charges.set(c.correlationId, { ...c, status: "pending", createdAt: new Date(), paidAt: null });
    },
    async findPixCharge(id) {
      return charges.get(id) ?? null;
    },
    async markPaidAndGrant(id, paidAt, days) {
      const c = charges.get(id);
      if (!c || c.status === "paid") return false;
      charges.set(id, { ...c, status: "paid", paidAt });
      grants.push({ correlationId: id, paidAt, days });
      return true;
    },
    async markExpired(id) {
      const c = charges.get(id);
      if (c && c.status === "pending") charges.set(id, { ...c, status: "expired" });
    },
  };
  return repo;
}
