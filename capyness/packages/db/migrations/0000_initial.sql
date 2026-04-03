CREATE TABLE `bookings` (
	`id` varchar(255) NOT NULL,
	`client_id` varchar(255) NOT NULL,
	`therapist_id` varchar(255) NOT NULL,
	`session_type_id` varchar(255) NOT NULL,
	`date` timestamp NOT NULL,
	`start_time` timestamp NOT NULL,
	`end_time` timestamp NOT NULL,
	`status` enum('Confirmed','Rescheduled','Canceled','Completed','Checked In') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `bookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` varchar(255) NOT NULL,
	`user_id` varchar(255) NOT NULL,
	`ic` varchar(50) NOT NULL,
	`gender` varchar(50),
	`nationality` varchar(100),
	`location` varchar(255),
	`occupation` varchar(255),
	`reason_for_service` text,
	`preferred_language` varchar(50),
	`emergency_contact_name` varchar(255),
	`emergency_contact_phone` varchar(50),
	`therapist_id` varchar(255),
	`signature_url` text,
	`consent_form_url` text,
	`is_details_form_filled` boolean NOT NULL DEFAULT false,
	`is_consent_form_signed` boolean NOT NULL DEFAULT false,
	CONSTRAINT `clients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `client_notes` (
	`id` varchar(255) NOT NULL,
	`client_id` varchar(255) NOT NULL,
	`therapist_id` varchar(255) NOT NULL,
	`note` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`is_deleted` boolean NOT NULL DEFAULT false,
	`deleted_at` timestamp,
	`modified_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `client_notes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `client_sessions` (
	`id` varchar(255) NOT NULL,
	`client_id` varchar(255) NOT NULL,
	`session_type_id` varchar(255) NOT NULL,
	`count` int NOT NULL DEFAULT 0,
	CONSTRAINT `client_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(255) NOT NULL,
	`user_id` varchar(255) NOT NULL,
	`expires_at` datetime NOT NULL,
	`remember_me` boolean NOT NULL DEFAULT false,
	CONSTRAINT `session_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(255) NOT NULL,
	`full_name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone_number` varchar(50),
	`password` varchar(255) NOT NULL,
	`user_role` enum('user','therapist','superadmin') NOT NULL,
	`code` varchar(50) NOT NULL DEFAULT '',
	`is_email_verified` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`modified_at` timestamp NOT NULL DEFAULT (now()),
	`is_deleted` boolean NOT NULL DEFAULT false,
	`deleted_at` timestamp,
	CONSTRAINT `users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `therapists` (
	`id` varchar(255) NOT NULL,
	`user_id` varchar(255) NOT NULL,
	`image_url` text,
	`title` varchar(255),
	`description` text,
	`remark` text,
	CONSTRAINT `therapists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `packages` (
	`id` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`price` decimal(10,2) NOT NULL,
	`price_per_session` decimal(10,2) NOT NULL,
	`session_type_id` varchar(255) NOT NULL,
	CONSTRAINT `packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` varchar(255) NOT NULL,
	`client_id` varchar(255) NOT NULL,
	`package_id` varchar(255) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`payment_method` varchar(50) NOT NULL,
	`status` varchar(50) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `session_types` (
	`id` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`is_online` boolean NOT NULL DEFAULT true,
	`is_in_person` boolean NOT NULL DEFAULT true,
	CONSTRAINT `session_types_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `therapist_leaves` (
	`id` varchar(255) NOT NULL,
	`therapist_id` varchar(255) NOT NULL,
	`start_time` timestamp NOT NULL,
	`end_time` timestamp NOT NULL,
	`reason` text,
	`leave_type` enum('AL','EL','ML','Others') NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `therapist_leaves_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_therapist_id_therapists_id_fk` FOREIGN KEY (`therapist_id`) REFERENCES `therapists`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_session_type_id_session_types_id_fk` FOREIGN KEY (`session_type_id`) REFERENCES `session_types`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `clients` ADD CONSTRAINT `clients_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `clients` ADD CONSTRAINT `clients_therapist_id_therapists_id_fk` FOREIGN KEY (`therapist_id`) REFERENCES `therapists`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `client_notes` ADD CONSTRAINT `client_notes_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `client_notes` ADD CONSTRAINT `client_notes_therapist_id_therapists_id_fk` FOREIGN KEY (`therapist_id`) REFERENCES `therapists`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `client_sessions` ADD CONSTRAINT `client_sessions_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `client_sessions` ADD CONSTRAINT `client_sessions_session_type_id_session_types_id_fk` FOREIGN KEY (`session_type_id`) REFERENCES `session_types`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `therapists` ADD CONSTRAINT `therapists_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `packages` ADD CONSTRAINT `packages_session_type_id_session_types_id_fk` FOREIGN KEY (`session_type_id`) REFERENCES `session_types`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_client_id_clients_id_fk` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_package_id_packages_id_fk` FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `therapist_leaves` ADD CONSTRAINT `therapist_leaves_therapist_id_therapists_id_fk` FOREIGN KEY (`therapist_id`) REFERENCES `therapists`(`id`) ON DELETE no action ON UPDATE no action;