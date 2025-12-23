CREATE TABLE `exerciseSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`resourceId` int NOT NULL,
	`startTime` timestamp NOT NULL,
	`endTime` timestamp,
	`actualDuration` int,
	`completed` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `exerciseSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessionFeedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`userId` int NOT NULL,
	`reliefRating` int,
	`feedbackNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sessionFeedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `exerciseSessions` ADD CONSTRAINT `exerciseSessions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `exerciseSessions` ADD CONSTRAINT `exerciseSessions_resourceId_resources_id_fk` FOREIGN KEY (`resourceId`) REFERENCES `resources`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessionFeedback` ADD CONSTRAINT `sessionFeedback_sessionId_exerciseSessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `exerciseSessions`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessionFeedback` ADD CONSTRAINT `sessionFeedback_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;