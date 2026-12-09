CREATE TABLE `medicine-forms` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL UNIQUE,
	`unit_type` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `medicines` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`is_otc` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `medicine-stock` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`medicine_variant_id` integer NOT NULL,
	`full_amount` integer NOT NULL,
	`current_amount` integer NOT NULL,
	`expiration_date` text NOT NULL,
	`expiration_opened` text,
	`tags` text DEFAULT '[]' NOT NULL,
	`notes` text,
	`last_check` integer NOT NULL,
	CONSTRAINT `fk_medicine-stock_medicine_variant_id_medicine-variants_id_fk` FOREIGN KEY (`medicine_variant_id`) REFERENCES `medicine-variants`(`id`)
);
--> statement-breakpoint
CREATE TABLE `medicine-variants` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`medicine_id` integer NOT NULL,
	`form_id` integer NOT NULL,
	`strength_desc` integer NOT NULL,
	`description` text NOT NULL,
	`expiration_opened_rule` text,
	CONSTRAINT `fk_medicine-variants_medicine_id_medicines_id_fk` FOREIGN KEY (`medicine_id`) REFERENCES `medicines`(`id`),
	CONSTRAINT `fk_medicine-variants_form_id_medicine-forms_id_fk` FOREIGN KEY (`form_id`) REFERENCES `medicine-forms`(`id`)
);
--> statement-breakpoint
CREATE INDEX `stock_medicine_id_idx` ON `medicine-stock` (`medicine_variant_id`);--> statement-breakpoint
CREATE INDEX `variant_medicine_id_idx` ON `medicine-variants` (`medicine_id`);--> statement-breakpoint
CREATE INDEX `variant_form_id_idx` ON `medicine-variants` (`form_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `variant_medicine_form_idx` ON `medicine-variants` (`medicine_id`,`form_id`,`strength_desc`);