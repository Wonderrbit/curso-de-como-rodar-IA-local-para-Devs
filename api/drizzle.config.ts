import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  driver: "better-sqlite3",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "./data/dev.sqlite",
  },
  verbose: true,
  strict: true,
});
