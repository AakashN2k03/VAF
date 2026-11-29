/*
  Warnings:

  - You are about to drop the column `interestRate` on the `loan` table. All the data in the column will be lost.
  - Added the required column `disbursedAmount` to the `Loan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `upfrontInterestAmount` to the `Loan` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weeklyAmount` to the `Loan` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `loan` DROP COLUMN `interestRate`,
    ADD COLUMN `disbursedAmount` DECIMAL(12, 2) NOT NULL,
    ADD COLUMN `upfrontInterestAmount` DECIMAL(12, 2) NOT NULL,
    ADD COLUMN `weeklyAmount` DECIMAL(12, 2) NOT NULL;
