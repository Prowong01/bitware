ALTER TABLE `packages` ADD `session_count` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_featured` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_single_session` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_first_trial` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_best_value` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `is_package_deal` boolean DEFAULT false NOT NULL;