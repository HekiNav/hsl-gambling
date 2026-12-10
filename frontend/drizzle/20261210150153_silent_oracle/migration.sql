PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_daily_bonus_table` (
	`dailyBonusId` text PRIMARY KEY,
	`userId` text,
	`claimedAt` integer NOT NULL,
	`date` text NOT NULL,
	`username` text NOT NULL,
	CONSTRAINT `fk_daily_bonus_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_daily_bonus_table`(`dailyBonusId`, `userId`, `claimedAt`, `username`) SELECT `dailyBonusId`, `userId`, `claimedAt`, `username` FROM `daily_bonus_table`;--> statement-breakpoint
DROP TABLE `daily_bonus_table`;--> statement-breakpoint
ALTER TABLE `__new_daily_bonus_table` RENAME TO `daily_bonus_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;