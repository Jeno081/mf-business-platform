-- AlterTable
ALTER TABLE `Order` ADD COLUMN `customerSeenAt` DATETIME(3) NULL;

-- Backfill: les commandes existantes ne doivent pas déclencher de badge rétroactif.
UPDATE `Order` SET `customerSeenAt` = `updatedAt` WHERE `customerSeenAt` IS NULL;

-- CreateTable
CREATE TABLE `AnnouncementRead` (
    `id` VARCHAR(191) NOT NULL,
    `visitorToken` VARCHAR(191) NOT NULL,
    `announcementId` VARCHAR(191) NOT NULL,
    `readAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `AnnouncementRead_visitorToken_announcementId_key`(`visitorToken`, `announcementId`),
    INDEX `AnnouncementRead_visitorToken_idx`(`visitorToken`),
    INDEX `AnnouncementRead_announcementId_idx`(`announcementId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AnnouncementRead` ADD CONSTRAINT `AnnouncementRead_announcementId_fkey` FOREIGN KEY (`announcementId`) REFERENCES `Announcement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
