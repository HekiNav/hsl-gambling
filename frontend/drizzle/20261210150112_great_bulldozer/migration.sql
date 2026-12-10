CREATE TABLE `daily_bonus_table` (
	`dailyBonusId` text PRIMARY KEY,
	`userId` text,
	`claimedAt` integer NOT NULL UNIQUE,
	`username` text NOT NULL,
	CONSTRAINT `fk_daily_bonus_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `transactions_table` (
	`transactionId` text PRIMARY KEY,
	`fromUserId` text,
	`toUserId` text,
	`gameId` text,
	`dailyBonusId` text,
	`amount` integer NOT NULL,
	`type` text NOT NULL,
	CONSTRAINT `fk_transactions_table_fromUserId_users_table_userId_fk` FOREIGN KEY (`fromUserId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_toUserId_users_table_userId_fk` FOREIGN KEY (`toUserId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_gameId_race_game_table_gameId_fk` FOREIGN KEY (`gameId`) REFERENCES `race_game_table`(`gameId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_dailyBonusId_daily_bonus_table_dailyBonusId_fk` FOREIGN KEY (`dailyBonusId`) REFERENCES `daily_bonus_table`(`dailyBonusId`) ON DELETE CASCADE
);
--> statement-breakpoint
ALTER TABLE `users_table` ADD `balance` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_race_game_table` (
	`gameId` text PRIMARY KEY,
	`userId` text,
	`trip1` text NOT NULL,
	`trip2` text NOT NULL,
	`state` text NOT NULL,
	`winState` integer,
	CONSTRAINT `fk_race_game_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_race_game_table`(`gameId`, `userId`, `trip1`, `trip2`, `state`, `winState`) SELECT `gameId`, `userId`, `trip1`, `trip2`, `state`, `winState` FROM `race_game_table`;--> statement-breakpoint
DROP TABLE `race_game_table`;--> statement-breakpoint
ALTER TABLE `__new_race_game_table` RENAME TO `race_game_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;