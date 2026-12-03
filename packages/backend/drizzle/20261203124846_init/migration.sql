CREATE TABLE `medicine-forms` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`unit_type` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `medicines` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`description` text NOT NULL,
	`is_otc` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `medicine-stock` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`medicine_id` integer NOT NULL,
	`medicine_form_id` integer NOT NULL,
	`full_amount` integer NOT NULL,
	`current_amount` integer NOT NULL,
	`expiration_date` text NOT NULL,
	`expiration_opened_rule` text,
	`expiration_opened` text,
	`tags` text DEFAULT '[]' NOT NULL,
	`notes` text,
	`last_check` integer NOT NULL,
	CONSTRAINT `fk_medicine-stock_medicine_id_medicines_id_fk` FOREIGN KEY (`medicine_id`) REFERENCES `medicines`(`id`),
	CONSTRAINT `fk_medicine-stock_medicine_form_id_medicine-forms_id_fk` FOREIGN KEY (`medicine_form_id`) REFERENCES `medicine-forms`(`id`)
);
--> statement-breakpoint
CREATE INDEX `medicine_id_idx` ON `medicine-stock` (`medicine_id`);