-- AlterTable
ALTER TABLE "booking" ADD COLUMN     "payment_status" VARCHAR(50) DEFAULT 'pending';

-- AlterTable
ALTER TABLE "payment" ADD COLUMN     "currency" VARCHAR(10) DEFAULT 'inr',
ADD COLUMN     "stripe_payment_intent_id" VARCHAR(255);
