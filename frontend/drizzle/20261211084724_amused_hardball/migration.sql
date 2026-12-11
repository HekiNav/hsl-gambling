ALTER TABLE `race_game_table` ADD `betTarget` integer;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users_table` (
	`userId` integer PRIMARY KEY AUTOINCREMENT,
	`email` text NOT NULL UNIQUE,
	`username` text NOT NULL,
	`password` text NOT NULL,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer NOT NULL,
	`balance` integer DEFAULT 500 NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users_table`(`userId`, `email`, `username`, `password`, `role`, `createdAt`, `balance`) SELECT `userId`, `email`, `username`, `password`, `role`, `createdAt`, `balance` FROM `users_table`;--> statement-breakpoint
DROP TABLE `users_table`;--> statement-breakpoint
ALTER TABLE `__new_users_table` RENAME TO `users_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;