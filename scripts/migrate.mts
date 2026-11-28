import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "../database";

async function runMigrations() {
  console.log("Running Migrations.");
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("Migrations Completed.");
    process.exit(0);
  } catch (error) {
    console.error("Encountered an Error", error);
    process.exit(1);
  }
}

runMigrations();
