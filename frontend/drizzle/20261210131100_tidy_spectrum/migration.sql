CREATE TABLE `race_game_table` (
	`gameId` text NOT NULL,
	`trip1` text NOT NULL,
	`trip2` text NOT NULL,
	`state` text NOT NULL,
	`bet` integer,
	`winState` integer,
	`amountWon` integer
);
--> statement-breakpoint
ALTER TABLE `users_table` RENAME COLUMN `id` TO `userId`;