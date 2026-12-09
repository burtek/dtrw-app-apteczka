PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_medicine-variants` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`medicine_id` integer NOT NULL,
	`form_id` integer NOT NULL,
	`strength_desc` integer,
	`description` text NOT NULL,
	`expiration_opened_rule` text,
	CONSTRAINT `fk_medicine-variants_medicine_id_medicines_id_fk` FOREIGN KEY (`medicine_id`) REFERENCES `medicines`(`id`),
	CONSTRAINT `fk_medicine-variants_form_id_medicine-forms_id_fk` FOREIGN KEY (`form_id`) REFERENCES `medicine-forms`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_medicine-variants`(`id`, `medicine_id`, `form_id`, `strength_desc`, `description`, `expiration_opened_rule`) SELECT `id`, `medicine_id`, `form_id`, `strength_desc`, `description`, `expiration_opened_rule` FROM `medicine-variants`;--> statement-breakpoint
DROP TABLE `medicine-variants`;--> statement-breakpoint
ALTER TABLE `__new_medicine-variants` RENAME TO `medicine-variants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `variant_medicine_id_idx` ON `medicine-variants` (`medicine_id`);--> statement-breakpoint
CREATE INDEX `variant_form_id_idx` ON `medicine-variants` (`form_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `variant_medicine_form_idx` ON `medicine-variants` (`medicine_id`,`form_id`,`strength_desc`);