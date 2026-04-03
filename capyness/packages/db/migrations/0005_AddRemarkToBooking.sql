ALTER TABLE `bookings` MODIFY COLUMN `therapist_id` varchar(255);--> statement-breakpoint
ALTER TABLE `bookings` ADD `remarks` varchar(500);