ALTER TABLE `clients` MODIFY COLUMN `gender` enum('Male','Female','Prefer Not to Say');--> statement-breakpoint
ALTER TABLE `users` ADD `email_verification_code` varchar(6);--> statement-breakpoint
ALTER TABLE `users` ADD `email_verification_code_expires_at` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `password_reset_code` varchar(6);--> statement-breakpoint
ALTER TABLE `users` ADD `password_reset_code_expires_at` timestamp;--> statement-breakpoint
ALTER TABLE `users` ADD `bukku_contact_id` varchar(255);--> statement-breakpoint
ALTER TABLE `payments` ADD `invoice_url` varchar(512);--> statement-breakpoint
ALTER TABLE `payments` ADD `ipay88_key` varchar(255);