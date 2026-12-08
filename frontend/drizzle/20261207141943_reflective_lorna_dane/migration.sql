CREATE TABLE `users_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`email` text NOT NULL UNIQUE,
	`password` text NOT NULL,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` blob NOT NULL
);
