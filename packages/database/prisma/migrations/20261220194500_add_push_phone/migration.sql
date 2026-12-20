-- AlterTable
ALTER TABLE `PushSubscription` ADD COLUMN `phone` VARCHAR(32) NULL;

-- CreateIndex
CREATE INDEX `PushSubscription_phone_revokedAt_idx` ON `PushSubscription`(`phone`, `revokedAt`);
