PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_transactions_table` (
	`transactionId` text PRIMARY KEY,
	`fromUserId` integer,
	`toUserId` integer,
	`gameId` text,
	`dailyBonusId` text,
	`timestamp` integer NOT NULL,
	`amount` integer NOT NULL,
	`type` text NOT NULL,
	CONSTRAINT `fk_transactions_table_fromUserId_users_table_userId_fk` FOREIGN KEY (`fromUserId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_toUserId_users_table_userId_fk` FOREIGN KEY (`toUserId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_gameId_race_game_table_gameId_fk` FOREIGN KEY (`gameId`) REFERENCES `race_game_table`(`gameId`) ON DELETE CASCADE,
	CONSTRAINT `fk_transactions_table_dailyBonusId_daily_bonus_table_dailyBonusId_fk` FOREIGN KEY (`dailyBonusId`) REFERENCES `daily_bonus_table`(`dailyBonusId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_transactions_table`(`transactionId`, `fromUserId`, `toUserId`, `gameId`, `dailyBonusId`, `timestamp`, `amount`, `type`) SELECT `transactionId`, `fromUserId`, `toUserId`, `gameId`, `dailyBonusId`, `timestamp`, `amount`, `type` FROM `transactions_table`;--> statement-breakpoint
DROP TABLE `transactions_table`;--> statement-breakpoint
ALTER TABLE `__new_transactions_table` RENAME TO `transactions_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;