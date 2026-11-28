import { drizzle } from "drizzle-orm/node-postgres";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined");
}

const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof drizzle>;
};

export const db = globalForDb.db ?? drizzle(process.env.DATABASE_URL);

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
