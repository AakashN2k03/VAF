/*
  Warnings:

  - A unique constraint covering the columns `[aadharNumber]` on the table `Customer` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `customer` ADD COLUMN `aadharNumber` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Customer_aadharNumber_key` ON `Customer`(`aadharNumber`);
