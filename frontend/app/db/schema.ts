import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { Role } from "../lib/defs";

export type GameState = "complete" | "in_progress"
export type TransactionType = "user_transfer" | "bet" | "payout" | "daily_bonus" | "admin_grant" | "initial_balance"
export type RaceType = "stop_count" | "total_delay" | "total_wait" | "tlp_accepted" | "doors_opened"
export type ClassicType = "classic"

export const usersTable = sqliteTable("users_table", {
  userId: int().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  username: text().notNull(),
  password: text().notNull(),
  role: text().$type<Role>().default("user").notNull(),
  createdAt: int().$defaultFn(() => Date.now()).notNull(),
  balance: int().default(0).notNull(),
  gamesPlayed: int().default(0).notNull(),
  gamesWon: int().default(0).notNull(),
  gamesLost: int().default(0).notNull(),
  amountBet: int().default(0).notNull(),
  amountWon: int().default(0).notNull(),
  amountLost: int().default(0).notNull(),
});

export const dailyBonusTable = sqliteTable("daily_bonus_table", {
  dailyBonusId: text().primaryKey().$defaultFn(() => (Math.random() * 0xFFFFFFFFFFFFF).toString(36).slice(0, 16)),
  userId: int().references(() => usersTable.userId, {onDelete: "cascade"}).notNull(),
  claimedAt: int({mode: "timestamp_ms"}).notNull(),
  date: text().notNull()
});

export const transactionsTable = sqliteTable("transactions_table", {
  transactionId: text().primaryKey().$defaultFn(() => (Math.random() * 0xFFFFFFFFFFFFF).toString(36).slice(0, 16)),
  fromUserId: int().references(() => usersTable.userId, {onDelete: "cascade"}),
  toUserId: int().references(() => usersTable.userId, {onDelete: "cascade"}),
  gameId: text().references(() => raceGameTable.gameId, {onDelete: "cascade"}),
  dailyBonusId: text().references(() => dailyBonusTable.dailyBonusId, {onDelete: "cascade"}),
  timestamp: int({mode: "timestamp_ms"}).notNull(),
  amount: int().notNull(),
  type: text().$type<TransactionType>().notNull()
});

export const raceGameTable = sqliteTable("race_game_table", {
  gameId: text().primaryKey().$defaultFn(() => (Math.random() * 0xFFFFFFFFFFFFF).toString(36).slice(0, 8)),
  userId: int().notNull().references(() => usersTable.userId, {onDelete: "cascade"}),
  trips: text().notNull(),
  state: text().$type<GameState>().notNull(),
  startTime: int({mode: "timestamp_ms"}).notNull(),
  betTarget: int(),
  winState: int().$type<0 | 1 | 2>(),
  mode: text().$type<RaceType>().notNull()
})
export const classicGameTable = sqliteTable("classic_game_table", {
  gameId: text().primaryKey().$defaultFn(() => (Math.random() * 0xFFFFFFFFFFFFF).toString(36).slice(0, 8)),
  userId: int().notNull().references(() => usersTable.userId, {onDelete: "cascade"}),
  tripId: text().notNull(),
  stopId: text().notNull(),
  state: text().$type<GameState>().notNull(),
  startTime: int({mode: "timestamp_ms"}).notNull(),
  betTarget: int({mode: "boolean"}),
  winState: int({mode: "boolean"}),
  mode: text().$type<ClassicType>().notNull()
})

export type User = typeof usersTable.$inferInsert;
export type PlainUser = Omit<User, "role" | "password" | "email">;
export type Transaction = typeof transactionsTable.$inferInsert;
