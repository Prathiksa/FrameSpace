-- AlterTable
ALTER TABLE `Category` ADD COLUMN `coverImage` VARCHAR(500) NULL,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `slug` VARCHAR(80) NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `name` VARCHAR(80) NOT NULL,
    MODIFY `description` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `Challenge` DROP COLUMN `deadline`,
    ADD COLUMN `coverImage` VARCHAR(500) NULL,
    ADD COLUMN `endDate` DATETIME(3) NOT NULL,
    ADD COLUMN `startDate` DATETIME(3) NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `title` VARCHAR(160) NOT NULL,
    MODIFY `theme` VARCHAR(120) NOT NULL;

-- AlterTable
ALTER TABLE `Collection` ADD COLUMN `isPublic` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `name` VARCHAR(120) NOT NULL,
    MODIFY `description` TEXT NULL;

-- AlterTable
ALTER TABLE `Comment` ADD COLUMN `updatedAt` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `Photo` ADD COLUMN `height` INTEGER NULL,
    ADD COLUMN `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `tags` VARCHAR(500) NULL,
    ADD COLUMN `views` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `width` INTEGER NULL,
    MODIFY `title` VARCHAR(160) NOT NULL,
    MODIFY `imageUrl` VARCHAR(500) NOT NULL,
    MODIFY `publicId` VARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE `Report` ADD COLUMN `adminNote` TEXT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    MODIFY `status` ENUM('PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `User` ADD COLUMN `avatarPublicId` VARCHAR(255) NULL,
    ADD COLUMN `fullName` VARCHAR(120) NULL,
    ADD COLUMN `isSuspended` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `location` VARCHAR(120) NULL,
    ADD COLUMN `website` VARCHAR(255) NULL,
    MODIFY `username` VARCHAR(50) NOT NULL,
    MODIFY `avatar` VARCHAR(500) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Category_slug_key` ON `Category`(`slug`);

-- CreateIndex
CREATE INDEX `Challenge_startDate_endDate_idx` ON `Challenge`(`startDate`, `endDate`);

-- CreateIndex
CREATE INDEX `ChallengeEntry_challengeId_idx` ON `ChallengeEntry`(`challengeId`);

-- CreateIndex
CREATE INDEX `Collection_isPublic_idx` ON `Collection`(`isPublic`);

-- CreateIndex
CREATE INDEX `Comment_photoId_createdAt_idx` ON `Comment`(`photoId`, `createdAt`);

-- CreateIndex
CREATE INDEX `Follow_followerId_idx` ON `Follow`(`followerId`);

-- CreateIndex
CREATE INDEX `Photo_visibility_createdAt_idx` ON `Photo`(`visibility`, `createdAt`);

-- CreateIndex
CREATE INDEX `Photo_isFeatured_idx` ON `Photo`(`isFeatured`);

-- CreateIndex
CREATE INDEX `Report_status_createdAt_idx` ON `Report`(`status`, `createdAt`);

-- CreateIndex
CREATE INDEX `User_createdAt_idx` ON `User`(`createdAt`);

-- CreateIndex
CREATE INDEX `User_role_idx` ON `User`(`role`);

-- RenameIndex
ALTER TABLE `ChallengeEntry` RENAME INDEX `ChallengeEntry_photoId_fkey` TO `ChallengeEntry_photoId_idx`;

-- RenameIndex
ALTER TABLE `ChallengeEntry` RENAME INDEX `ChallengeEntry_userId_fkey` TO `ChallengeEntry_userId_idx`;

-- RenameIndex
ALTER TABLE `Collection` RENAME INDEX `Collection_userId_fkey` TO `Collection_userId_idx`;

-- RenameIndex
ALTER TABLE `CollectionPhoto` RENAME INDEX `CollectionPhoto_photoId_fkey` TO `CollectionPhoto_photoId_idx`;

-- RenameIndex
ALTER TABLE `Comment` RENAME INDEX `Comment_userId_fkey` TO `Comment_userId_idx`;

-- RenameIndex
ALTER TABLE `Follow` RENAME INDEX `Follow_followingId_fkey` TO `Follow_followingId_idx`;

-- RenameIndex
ALTER TABLE `Like` RENAME INDEX `Like_photoId_fkey` TO `Like_photoId_idx`;

-- RenameIndex
ALTER TABLE `Photo` RENAME INDEX `Photo_categoryId_fkey` TO `Photo_categoryId_idx`;

-- RenameIndex
ALTER TABLE `Photo` RENAME INDEX `Photo_userId_fkey` TO `Photo_userId_idx`;

-- RenameIndex
ALTER TABLE `Report` RENAME INDEX `Report_photoId_fkey` TO `Report_photoId_idx`;

-- RenameIndex
ALTER TABLE `Report` RENAME INDEX `Report_reporterId_fkey` TO `Report_reporterId_idx`;

