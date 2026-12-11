PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_daily_bonus_table` (
	`dailyBonusId` text PRIMARY KEY,
	`userId` integer,
	`claimedAt` integer NOT NULL,
	`date` text NOT NULL,
	`username` text NOT NULL,
	CONSTRAINT `fk_daily_bonus_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_daily_bonus_table`(`dailyBonusId`, `userId`, `claimedAt`, `date`, `username`) SELECT `dailyBonusId`, `userId`, `claimedAt`, `date`, `username` FROM `daily_bonus_table`;--> statement-breakpoint
DROP TABLE `daily_bonus_table`;--> statement-breakpoint
ALTER TABLE `__new_daily_bonus_table` RENAME TO `daily_bonus_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_race_game_table` (
	`gameId` text PRIMARY KEY,
	`userId` integer NOT NULL,
	`trip1` text NOT NULL,
	`trip2` text NOT NULL,
	`state` text NOT NULL,
	`winState` integer,
	`mode` text NOT NULL,
	CONSTRAINT `fk_race_game_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_race_game_table`(`gameId`, `userId`, `trip1`, `trip2`, `state`, `winState`, `mode`) SELECT `gameId`, `userId`, `trip1`, `trip2`, `state`, `winState`, `mode` FROM `race_game_table`;--> statement-breakpoint
DROP TABLE `race_game_table`;--> statement-breakpoint
ALTER TABLE `__new_race_game_table` RENAME TO `race_game_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_transactions_table` (
	`transactionId` text PRIMARY KEY,
	`fromUserId` integer,
	`toUserId` integer,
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
INSERT INTO `__new_transactions_table`(`transactionId`, `fromUserId`, `toUserId`, `gameId`, `dailyBonusId`, `amount`, `type`) SELECT `transactionId`, `fromUserId`, `toUserId`, `gameId`, `dailyBonusId`, `amount`, `type` FROM `transactions_table`;--> statement-breakpoint
DROP TABLE `transactions_table`;--> statement-breakpoint
ALTER TABLE `__new_transactions_table` RENAME TO `transactions_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;