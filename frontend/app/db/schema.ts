import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { Role } from "../lib/defs";

export type GameState = "complete" | "in_progress"

export const usersTable = sqliteTable("users_table", {
  userId: int().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  username: text().notNull(),
  password: text().notNull(),
  role: text().$type<Role>().default("user").notNull(),
  createdAt: int().$defaultFn(() => Date.now()).notNull(),
});

export const raceGameTable = sqliteTable("race_game_table", {
  gameId: text().$defaultFn(() => (Math.random() * 0xFFFFFFFFFFFFF).toString(36).slice(0, 8)).notNull(),
  userId: text().references(() => usersTable.userId, {onDelete: "cascade"}),
  trip1: text().notNull(),
  trip2: text().notNull(), 
  state: text().$type<GameState>().notNull(),
  bet: int(),
  winState: int({mode: "boolean"}),
  amountWon: int()
})

export type User = typeof usersTable.$inferSelect;
