ALTER TABLE `users` ADD `is_sub_user` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `parent_user_id` varchar(255);--> statement-breakpoint
ALTER TABLE `session_types` ADD `sequence` int DEFAULT 0 NOT NULL;