import { describe, expect, it } from "vitest";
import { fakeGateway, fakeRepo } from "./fakes";
import { confirmPixCharge, createPixCheckout } from "./use-cases";

describe("createPixCheckout", () => {
  it("creates the charge at Woovi and stores it as pending for the user", async () => {
    const gateway = fakeGateway();
    const repo = fakeRepo();
    const out = await createPixCheckout("user-1", { gateway, repo, priceCents: 2990, newId: () => "corr-1" });

    expect(out).toEqual({ correlationId: "corr-1", brCode: "br-corr-1", qrCodeImage: "qr-corr-1", valueCents: 2990 });
    expect(gateway.created).toEqual([{ correlationId: "corr-1", valueCents: 2990, comment: "Plano pro" }]);
    expect(repo.charges.get("corr-1")).toMatchObject({ userId: "user-1", plan: "pro", status: "pending" });
  });
});

describe("confirmPixCharge", () => {
  const paidAt = new Date("2026-06-01T00:00:00Z");
  const setup = async () => {
    const gateway = fakeGateway();
    const repo = fakeRepo();
    await createPixCheckout("user-1", { gateway, repo, priceCents: 2990, newId: () => "corr-1" });
    return { gateway, repo, deps: { gateway, repo, days: 30 } };
  };

  it("returns unknown for a charge we never created, without calling Woovi", async () => {
    const { gateway, deps } = await setup();
    expect(await confirmPixCharge("nope", deps)).toBe("unknown");
    expect(gateway.lookups).toEqual([]);
  });

  it("stays pending while Woovi says so", async () => {
    const { repo, deps } = await setup();
    expect(await confirmPixCharge("corr-1", deps)).toBe("pending");
    expect(repo.grants).toEqual([]);
  });

  it("grants access once when Woovi reports it paid", async () => {
    const { gateway, repo, deps } = await setup();
    gateway.remote.set("corr-1", { status: "paid", paidAt });
    expect(await confirmPixCharge("corr-1", deps)).toBe("paid");
    expect(await confirmPixCharge("corr-1", deps)).toBe("paid");
    expect(repo.grants).toEqual([{ correlationId: "corr-1", paidAt, days: 30 }]);
  });

  it("marks expired charges", async () => {
    const { gateway, repo, deps } = await setup();
    gateway.remote.set("corr-1", { status: "expired", paidAt: null });
    expect(await confirmPixCharge("corr-1", deps)).toBe("expired");
    expect(repo.charges.get("corr-1")?.status).toBe("expired");
  });

  it("treats a charge Woovi does not know as pending", async () => {
    const { gateway, deps } = await setup();
    gateway.remote.delete("corr-1");
    expect(await confirmPixCharge("corr-1", deps)).toBe("pending");
  });
});
