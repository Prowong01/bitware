ALTER TABLE `bookings` ADD `session_mode` enum('In Person','Online') NOT NULL;--> statement-breakpoint
ALTER TABLE `packages` ADD `original_price` decimal(10,2);