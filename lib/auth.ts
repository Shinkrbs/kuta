import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/database";
import { nextCookies } from "better-auth/next-js";
import * as schema from "@/database/schema/index.schema"

export const auth = betterAuth({
  appName: "Kuta", // Change depending on project(app) name
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true }, // Add gmail, smtp provider next
  database: drizzleAdapter(db, {
    provider: "pg",
    schema, // or "mysql", "sqlite"
  }),
  plugins: [nextCookies()],
});

// Better-Auth Instance
