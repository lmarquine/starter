import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Local dev reads .env.local; CI/Railway inject DATABASE_URL directly.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
});
