// @ts-nocheck
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    password: process.env.POSTGRES_PASSWORD,
    user: process.env.POSTGRES_USER,
    port: Number(process.env.POSTGRES_PORT),
    database: "hsl-gambling",
    host: "localhost",
    ssl: false
  }
});
