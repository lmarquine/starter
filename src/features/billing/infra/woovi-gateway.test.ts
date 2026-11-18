import { describe, expect, it } from "vitest";
import { createWooviGateway } from "./woovi-gateway";

const charge = (over: Record<string, unknown> = {}) => ({
  charge: { correlationID: "c1", status: "ACTIVE", brCode: "000201", qrCodeImage: "https://q/img", ...over },
});

function stub(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchFn = (async (url: URL, init: RequestInit) => {
    calls.push({ url: url.toString(), init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { calls, gateway: createWooviGateway({ baseUrl: "https://woovi.test", appId: "app-id", fetch: fetchFn }) };
}

describe("woovi gateway", () => {
  it("creates a charge with the app id header and value in cents", async () => {
    const { calls, gateway } = stub(200, charge());
    expect(await gateway.createCharge({ correlationId: "c1", valueCents: 2990, comment: "x" })).toEqual({
      brCode: "000201",
      qrCodeImage: "https://q/img",
    });
    expect(calls[0].url).toBe("https://woovi.test/api/v1/charge");
    expect(calls[0].init.method).toBe("POST");
    expect(new Headers(calls[0].init.headers).get("authorization")).toBe("app-id");
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ correlationID: "c1", value: 2990, comment: "x" });
  });

  it("maps statuses", async () => {
    expect(await stub(200, charge()).gateway.getCharge("c1")).toEqual({ status: "pending", paidAt: null });
    expect(await stub(200, charge({ status: "EXPIRED" })).gateway.getCharge("c1")).toMatchObject({ status: "expired" });
    expect(
      await stub(200, charge({ status: "COMPLETED", paidAt: "2026-06-01T00:00:00Z" })).gateway.getCharge("c1"),
    ).toEqual({ status: "paid", paidAt: new Date("2026-06-01T00:00:00Z") });
  });

  it("returns null on 404 and throws on other errors or bad payloads", async () => {
    expect(await stub(404, {}).gateway.getCharge("c1")).toBeNull();
    await expect(stub(500, {}).gateway.getCharge("c1")).rejects.toThrow("500");
    await expect(stub(200, { charge: { status: "COMPLETED" } }).gateway.getCharge("c1")).rejects.toThrow();
    await expect(stub(200, charge({ correlationID: "other" })).gateway.getCharge("c1")).rejects.toThrow();
  });

  it("encodes the correlation id in the path", async () => {
    const { calls, gateway } = stub(404, {});
    await gateway.getCharge("../x?y");
    expect(calls[0].url).toBe("https://woovi.test/api/v1/charge/..%2Fx%3Fy");
  });
});
