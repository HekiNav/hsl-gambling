import { int, sqliteTable, text, blob } from "drizzle-orm/sqlite-core";
import { Role } from "../lib/defs";

export const usersTable = sqliteTable("users_table", {
  id: int().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  username: text().notNull(),
  password: text().notNull(),
  role: text().$type<Role>().default("user").notNull(),
  createdAt: blob().$defaultFn(() => Temporal.Now.instant().epochNanoseconds).notNull(),
});


export type User = typeof usersTable.$inferSelect;
