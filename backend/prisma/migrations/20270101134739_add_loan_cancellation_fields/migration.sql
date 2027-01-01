-- AlterTable
ALTER TABLE `loan` ADD COLUMN `cancellationReason` TEXT NULL,
    ADD COLUMN `cancelledAt` DATETIME(3) NULL,
    ADD COLUMN `cancelledById` INTEGER NULL,
    ADD COLUMN `waivedAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0;

-- AddForeignKey
ALTER TABLE `Loan` ADD CONSTRAINT `Loan_cancelledById_fkey` FOREIGN KEY (`cancelledById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
