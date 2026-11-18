import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import * as schema from "@/db/schema";

export interface TestDb {
  db: ReturnType<typeof drizzle<typeof schema>>;
  stop: () => Promise<void>;
}

/** Real Postgres with the project's migrations applied. Use in *.int.test.ts. */
export async function startTestDb(): Promise<TestDb> {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer("postgres:18-alpine").start();
  const client = postgres(container.getConnectionUri(), { max: 2, onnotice: () => {} });
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return {
    db,
    stop: async () => {
      await client.end();
      await container.stop();
    },
  };
}

export async function insertUser(db: TestDb["db"], id = crypto.randomUUID()) {
  await db.insert(schema.user).values({ id, name: "Test", email: `${id}@test.dev`, emailVerified: true });
  return id;
}
