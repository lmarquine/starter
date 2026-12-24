import { describe, expect, it } from "vitest";
import { exportUserData, type UserDataRepository } from "./export-user-data";

const at = new Date("2026-01-02T03:04:05Z");
const userId = "u1";

const repo: UserDataRepository = {
  findUser: async () => ({
    id: userId,
    name: "Ana",
    email: "ana@test.dev",
    emailVerified: true,
    image: null,
    createdAt: at,
    updatedAt: at,
    twoFactorEnabled: false,
    stripeCustomerId: "cus_1",
    role: "user",
  }),
  listAccounts: async () => [
    {
      id: "a1",
      accountId: "acc",
      providerId: "credential",
      userId,
      accessToken: "SECRET-access",
      refreshToken: "SECRET-refresh",
      idToken: "SECRET-id",
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      scope: null,
      password: "SECRET-hash",
      createdAt: at,
      updatedAt: at,
    },
  ],
  listSessions: async () => [
    {
      id: "s1",
      token: "SECRET-token",
      expiresAt: at,
      createdAt: at,
      updatedAt: at,
      ipAddress: "127.0.0.1",
      userAgent: "UA",
      userId,
      secondFactor: false,
    },
  ],
  listPasskeys: async () => [
    {
      id: "p1",
      name: "Laptop",
      publicKey: "SECRET-pk",
      userId,
      credentialID: "SECRET-cred",
      counter: 1,
      deviceType: "multiDevice",
      backedUp: true,
      transports: null,
      createdAt: at,
      aaguid: null,
    },
  ],
  listConsents: async () => [{ id: "c1", userId, document: "terms", version: "v1", acceptedAt: at }],
  listSubscriptions: async () => [],
  listPixCharges: async () => [],
};

describe("exportUserData", () => {
  it("returns the user's data without secrets", async () => {
    const data = await exportUserData(userId, repo);
    const json = JSON.stringify(data);
    expect(data?.profile.email).toBe("ana@test.dev");
    expect(data?.accounts).toEqual([{ providerId: "credential", createdAt: at }]);
    expect(data?.sessions).toEqual([{ createdAt: at, expiresAt: at, ipAddress: "127.0.0.1", userAgent: "UA" }]);
    expect(data?.passkeys).toEqual([{ name: "Laptop", deviceType: "multiDevice", createdAt: at }]);
    expect(data?.consents).toEqual([{ document: "terms", version: "v1", acceptedAt: at }]);
    expect(json).not.toContain("SECRET");
    expect(json).not.toMatch(/password|token/i);
  });

  it("returns null for an unknown user", async () => {
    expect(await exportUserData(userId, { ...repo, findUser: async () => undefined })).toBeNull();
  });
});
