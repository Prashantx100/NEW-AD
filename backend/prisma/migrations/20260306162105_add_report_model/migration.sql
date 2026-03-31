/*
  Warnings:

  - You are about to drop the column `razorpay_order_id` on the `payment` table. All the data in the column will be lost.
  - You are about to drop the column `razorpay_payment_id` on the `payment` table. All the data in the column will be lost.
  - You are about to drop the column `razorpay_signature` on the `payment` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "payment_razorpay_order_id_key";

-- DropIndex
DROP INDEX "payment_razorpay_payment_id_key";

-- AlterTable
ALTER TABLE "payment" DROP COLUMN "razorpay_order_id",
DROP COLUMN "razorpay_payment_id",
DROP COLUMN "razorpay_signature";

-- CreateTable
CREATE TABLE "report" (
    "id" SERIAL NOT NULL,
    "generatedBy" INTEGER NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reportData" JSONB NOT NULL,
    "downloadedAt" TIMESTAMP(3),

    CONSTRAINT "report_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "report" ADD CONSTRAINT "report_generatedBy_fkey" FOREIGN KEY ("generatedBy") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
