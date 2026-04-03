ALTER TABLE `clients` ADD `has_purchased_mental_health_screening` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `clients` ADD `has_purchased_first_trial` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_mental_health_screening` boolean DEFAULT false NOT NULL;