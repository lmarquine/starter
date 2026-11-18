import Redis from "ioredis";
import { GenericContainer, type StartedTestContainer } from "testcontainers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { redisStorage } from "./redis-storage";

describe("redisStorage", () => {
  let container: StartedTestContainer;
  let redis: Redis;

  beforeAll(async () => {
    container = await new GenericContainer("redis:8-alpine").withExposedPorts(6379).start();
    redis = new Redis(container.getMappedPort(6379), container.getHost());
  });
  afterAll(async () => {
    await redis.quit();
    await container.stop();
  });

  it("increments with a fixed-window TTL set only on creation", async () => {
    const s = redisStorage(redis);
    expect(await s.increment("rl:a", 60)).toBe(1);
    await redis.expire("rl:a", 5);
    expect(await s.increment("rl:a", 60)).toBe(2);
    expect(await redis.ttl("rl:a")).toBeLessThanOrEqual(5);
  });

  it("getAndDelete returns the value once", async () => {
    const s = redisStorage(redis);
    await s.set("k", "v", 30);
    expect(await s.getAndDelete("k")).toBe("v");
    expect(await s.get("k")).toBeNull();
  });
});
