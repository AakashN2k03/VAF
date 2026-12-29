-- AlterTable
ALTER TABLE `loanpayment` ADD COLUMN `installmentAmountPaid` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `lateFeePaid` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `onlineCharge` DECIMAL(12, 2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `LoanInstallment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `installmentNo` INTEGER NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `amountDue` DECIMAL(12, 2) NOT NULL,
    `lateFee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `status` ENUM('PENDING', 'PAID', 'PREPAID') NOT NULL DEFAULT 'PENDING',
    `loanId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `LoanInstallment_loanId_dueDate_idx`(`loanId`, `dueDate`),
    UNIQUE INDEX `LoanInstallment_loanId_installmentNo_key`(`loanId`, `installmentNo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PaymentAllocation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `installmentAmountApplied` DECIMAL(12, 2) NOT NULL,
    `lateFeeApplied` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `paymentId` INTEGER NOT NULL,
    `installmentId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PaymentAllocation_paymentId_idx`(`paymentId`),
    INDEX `PaymentAllocation_installmentId_idx`(`installmentId`),
    UNIQUE INDEX `PaymentAllocation_paymentId_installmentId_key`(`paymentId`, `installmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `LoanPayment_loanId_paymentDate_idx` ON `LoanPayment`(`loanId`, `paymentDate`);

-- AddForeignKey
ALTER TABLE `LoanInstallment` ADD CONSTRAINT `LoanInstallment_loanId_fkey` FOREIGN KEY (`loanId`) REFERENCES `Loan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentAllocation` ADD CONSTRAINT `PaymentAllocation_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `LoanPayment`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaymentAllocation` ADD CONSTRAINT `PaymentAllocation_installmentId_fkey` FOREIGN KEY (`installmentId`) REFERENCES `LoanInstallment`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
