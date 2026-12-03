PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_medicine-forms` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL UNIQUE,
	`unit_type` text NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_medicine-forms`(`id`, `name`, `unit_type`) SELECT `id`, `name`, `unit_type` FROM `medicine-forms`;--> statement-breakpoint
DROP TABLE `medicine-forms`;--> statement-breakpoint
ALTER TABLE `__new_medicine-forms` RENAME TO `medicine-forms`;--> statement-breakpoint
PRAGMA foreign_keys=ON;