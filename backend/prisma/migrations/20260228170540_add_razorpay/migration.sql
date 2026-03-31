/*
  Warnings:

  - You are about to drop the column `user_id` on the `payment` table. All the data in the column will be lost.
  - You are about to drop the `payment_orders` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[razorpay_order_id]` on the table `payment` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "payment" DROP CONSTRAINT "payment_user_id_fkey";

-- DropForeignKey
ALTER TABLE "payment_orders" DROP CONSTRAINT "payment_orders_user_id_fkey";

-- AlterTable
ALTER TABLE "payment" DROP COLUMN "user_id",
ADD COLUMN     "razorpay_signature" TEXT,
ALTER COLUMN "razorpay_order_id" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "razorpay_payment_id" SET DATA TYPE VARCHAR(255);

-- DropTable
DROP TABLE "payment_orders";

-- CreateIndex
CREATE UNIQUE INDEX "payment_razorpay_order_id_key" ON "payment"("razorpay_order_id");
