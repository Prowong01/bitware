ALTER TABLE `therapists` RENAME COLUMN `title` TO `introduction1`;--> statement-breakpoint
ALTER TABLE `therapists` RENAME COLUMN `description` TO `introduction2`;--> statement-breakpoint
ALTER TABLE `therapists` RENAME COLUMN `remark` TO `introduction3`;--> statement-breakpoint
ALTER TABLE `therapists` ADD `professional_qualifications` text;--> statement-breakpoint
ALTER TABLE `therapists` ADD `professional_affiliation` text;--> statement-breakpoint
ALTER TABLE `therapists` ADD `languages` text;