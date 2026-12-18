ALTER TABLE `race_game_table` ADD `trips` text NOT NULL;--> statement-breakpoint
ALTER TABLE `race_game_table` DROP COLUMN `trip1`;--> statement-breakpoint
ALTER TABLE `race_game_table` DROP COLUMN `trip2`;