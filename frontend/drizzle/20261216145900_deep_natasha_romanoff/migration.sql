ALTER TABLE `transactions_table` ADD `timestamp` integer DEFAULT 1797433140028 NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_race_game_table` (
	`gameId` text PRIMARY KEY,
	`userId` integer NOT NULL,
	`trip1` text NOT NULL,
	`trip2` text NOT NULL,
	`state` text NOT NULL,
	`startTime` integer NOT NULL,
	`betTarget` integer,
	`winState` integer,
	`mode` text NOT NULL,
	CONSTRAINT `fk_race_game_table_userId_users_table_userId_fk` FOREIGN KEY (`userId`) REFERENCES `users_table`(`userId`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_race_game_table`(`gameId`, `userId`, `trip1`, `trip2`, `state`, `startTime`, `betTarget`, `winState`, `mode`) SELECT `gameId`, `userId`, `trip1`, `trip2`, `state`, `startTime`, `betTarget`, `winState`, `mode` FROM `race_game_table`;--> statement-breakpoint
DROP TABLE `race_game_table`;--> statement-breakpoint
ALTER TABLE `__new_race_game_table` RENAME TO `race_game_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;