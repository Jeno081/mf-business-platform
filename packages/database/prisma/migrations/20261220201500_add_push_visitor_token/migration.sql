-- AlterTable
ALTER TABLE `PushSubscription` ADD COLUMN `visitorToken` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `PushSubscription_visitorToken_revokedAt_idx` ON `PushSubscription`(`visitorToken`, `revokedAt`);
