PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users_table` (
	`userId` integer PRIMARY KEY AUTOINCREMENT,
	`email` text NOT NULL UNIQUE,
	`username` text NOT NULL,
	`password` text NOT NULL,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer NOT NULL,
	`balance` integer DEFAULT 0 NOT NULL,
	`gamesPlayed` integer DEFAULT 0 NOT NULL,
	`gamesWon` integer DEFAULT 0 NOT NULL,
	`gamesLost` integer DEFAULT 0 NOT NULL,
	`amountBet` integer DEFAULT 0 NOT NULL,
	`amountWon` integer DEFAULT 0 NOT NULL,
	`amountLost` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users_table`(`userId`, `email`, `username`, `password`, `role`, `createdAt`, `balance`, `gamesPlayed`, `gamesWon`, `gamesLost`, `amountBet`, `amountWon`, `amountLost`) SELECT `userId`, `email`, `username`, `password`, `role`, `createdAt`, `balance`, `gamesPlayed`, `gamesWon`, `gamesLost`, `amountBet`, `amountWon`, `amountLost` FROM `users_table`;--> statement-breakpoint
DROP TABLE `users_table`;--> statement-breakpoint
ALTER TABLE `__new_users_table` RENAME TO `users_table`;--> statement-breakpoint
PRAGMA foreign_keys=ON;