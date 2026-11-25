CREATE TABLE `participant` (
	`id` text PRIMARY KEY NOT NULL,
	`santa_id` text NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`token` text NOT NULL,
	`assignee_id` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`santa_id`) REFERENCES `santa`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`assignee_id`) REFERENCES `participant`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `participant_token_unique` ON `participant` (`token`);--> statement-breakpoint
CREATE UNIQUE INDEX `participant_santa_name_unique` ON `participant` (`santa_id`,`name_key`);--> statement-breakpoint
CREATE INDEX `participant_santa_idx` ON `participant` (`santa_id`);--> statement-breakpoint
CREATE TABLE `santa` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`event_date` text,
	`rules` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`locked_at` integer
);
