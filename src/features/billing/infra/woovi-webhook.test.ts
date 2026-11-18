import { describe, expect, it } from "vitest";
import { fakeGateway, fakeRepo } from "../application/fakes";
import { confirmPixCharge, createPixCheckout } from "../application/use-cases";
import { handleWooviWebhook } from "./woovi-webhook";

async function setup(expectedSecret?: string) {
  const gateway = fakeGateway();
  const repo = fakeRepo();
  await createPixCheckout("user-1", { gateway, repo, priceCents: 2990, newId: () => "corr-1" });
  const deps = { expectedSecret, confirm: (id: string) => confirmPixCharge(id, { gateway, repo, days: 30 }) };
  return { gateway, repo, deps };
}

const forged = { event: "OPENPIX:CHARGE_COMPLETED", charge: { correlationID: "corr-1", status: "COMPLETED" } };

describe("handleWooviWebhook", () => {
  it("ignores a forged COMPLETED status while Woovi still says pending", async () => {
    const { repo, deps } = await setup();
    const res = await handleWooviWebhook({ body: forged, providedSecret: null }, deps);
    expect(res).toEqual({ status: 200, body: { ok: true, result: "pending" } });
    expect(repo.grants).toEqual([]);
  });

  it("grants when Woovi confirms payment", async () => {
    const { gateway, repo, deps } = await setup();
    gateway.remote.set("corr-1", { status: "paid", paidAt: new Date() });
    const body = { charge: { correlationID: "corr-1", status: "ACTIVE" } }; // payload status is irrelevant
    expect((await handleWooviWebhook({ body, providedSecret: null }, deps)).body.result).toBe("paid");
    expect(repo.grants).toHaveLength(1);
  });

  it("answers 200 no-op for unknown charges and non-charge payloads", async () => {
    const { gateway, deps } = await setup();
    const unknown = { charge: { correlationID: "other" } };
    expect((await handleWooviWebhook({ body: unknown, providedSecret: null }, deps)).body.result).toBe("unknown");
    expect((await handleWooviWebhook({ body: { evento: "teste_webhook" }, providedSecret: null }, deps)).body).toEqual({
      ok: true,
      result: "ignored",
    });
    expect(gateway.lookups).toEqual([]);
  });

  it("requires the secret when configured", async () => {
    const { gateway, deps } = await setup("s3cret");
    gateway.remote.set("corr-1", { status: "paid", paidAt: new Date() });
    expect((await handleWooviWebhook({ body: forged, providedSecret: null }, deps)).status).toBe(401);
    expect((await handleWooviWebhook({ body: forged, providedSecret: "wrong" }, deps)).status).toBe(401);
    expect((await handleWooviWebhook({ body: forged, providedSecret: "s3cret" }, deps)).body.result).toBe("paid");
  });
});
