import type { SecondaryStorage } from "better-auth";
import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };

export function getRedis(url: string): Redis {
  globalForRedis.redis ??= new Redis(url, { maxRetriesPerRequest: 2 });
  return globalForRedis.redis;
}

export function redisStorage(redis: Redis): SecondaryStorage {
  return {
    get: (key) => redis.get(key),
    getAndDelete: (key) => redis.getdel(key),
    async set(key, value, ttl) {
      if (ttl) await redis.set(key, value, "EX", ttl);
      else await redis.set(key, value);
    },
    async delete(key) {
      await redis.del(key);
    },
    // Fixed window: TTL is set only when the counter is created (EXPIRE NX).
    async increment(key, ttl) {
      const result = await redis.multi().incr(key).expire(key, ttl, "NX").exec();
      const [err, value] = result?.[0] ?? [new Error("redis multi returned null"), null];
      if (err) throw err;
      return Number(value);
    },
  };
}
