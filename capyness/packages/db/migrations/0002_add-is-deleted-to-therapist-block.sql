ALTER TABLE `clients` MODIFY COLUMN `gender` enum('Male','Female');--> statement-breakpoint
ALTER TABLE `therapist_leaves` ADD `is_deleted` boolean DEFAULT false NOT NULL;