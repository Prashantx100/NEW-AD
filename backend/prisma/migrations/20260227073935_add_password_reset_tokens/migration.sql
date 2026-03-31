-- CreateEnum
CREATE TYPE "HoardingSide" AS ENUM ('north', 'south', 'west', 'east');

-- CreateEnum
CREATE TYPE "TrackStatusEnum" AS ENUM ('pending', 'active', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('pending', 'success', 'failed', 'refunded');

-- CreateTable
CREATE TABLE "role" (
    "role_id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "role_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" SERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password" TEXT NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "phone_number" VARCHAR(10),
    "role_id" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "block_remarks" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "city" (
    "city_id" SERIAL NOT NULL,
    "city_name" VARCHAR(100) NOT NULL,

    CONSTRAINT "city_pkey" PRIMARY KEY ("city_id")
);

-- CreateTable
CREATE TABLE "location" (
    "location_id" SERIAL NOT NULL,
    "location_name" VARCHAR(100) NOT NULL,
    "city_id" INTEGER,
    "pricing_premium" DECIMAL(5,2) DEFAULT 0.00,

    CONSTRAINT "location_pkey" PRIMARY KEY ("location_id")
);

-- CreateTable
CREATE TABLE "crossroad_details" (
    "crossroad_id" SERIAL NOT NULL,
    "crossroad_name" VARCHAR(100) NOT NULL,
    "address" TEXT NOT NULL,
    "location_id" INTEGER,

    CONSTRAINT "crossroad_details_pkey" PRIMARY KEY ("crossroad_id")
);

-- CreateTable
CREATE TABLE "size" (
    "size_id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,

    CONSTRAINT "size_pkey" PRIMARY KEY ("size_id")
);

-- CreateTable
CREATE TABLE "hoarding" (
    "hoarding_id" SERIAL NOT NULL,
    "size_id" INTEGER,
    "crossroad_id" INTEGER,
    "side" "HoardingSide" NOT NULL,
    "rate" DECIMAL(10,2) NOT NULL,
    "is_available" BOOLEAN DEFAULT true,
    "image_url" TEXT,

    CONSTRAINT "hoarding_pkey" PRIMARY KEY ("hoarding_id")
);

-- CreateTable
CREATE TABLE "booking" (
    "booking_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "total_amount" DECIMAL(12,2) NOT NULL,
    "booking_date" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_pkey" PRIMARY KEY ("booking_id")
);

-- CreateTable
CREATE TABLE "track_status" (
    "tracking_id" SERIAL NOT NULL,
    "booking_id" INTEGER,
    "hoarding_id" INTEGER,
    "status" "TrackStatusEnum" DEFAULT 'pending',
    "live_image_url" TEXT,

    CONSTRAINT "track_status_pkey" PRIMARY KEY ("tracking_id")
);

-- CreateTable
CREATE TABLE "ad_content_image" (
    "image_id" SERIAL NOT NULL,
    "booking_id" INTEGER,
    "image_url" TEXT NOT NULL,
    "upload_date" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "version_number" INTEGER,
    "admin_approval_status" "ApprovalStatus" DEFAULT 'pending',
    "admin_id_reviewer" INTEGER,
    "rejection_reason" TEXT,

    CONSTRAINT "ad_content_image_pkey" PRIMARY KEY ("image_id")
);

-- CreateTable
CREATE TABLE "payment" (
    "payment_id" SERIAL NOT NULL,
    "booking_id" INTEGER,
    "transaction_id" VARCHAR(100),
    "amount_paid" DECIMAL(12,2) NOT NULL,
    "payment_date" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "payment_method" VARCHAR(50) NOT NULL,
    "transaction_status" "TransactionStatus" NOT NULL DEFAULT 'pending',

    CONSTRAINT "payment_pkey" PRIMARY KEY ("payment_id")
);

-- CreateTable
CREATE TABLE "review" (
    "review_id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "booking_id" INTEGER,
    "rating" INTEGER,
    "comment" TEXT NOT NULL,
    "review_date" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_pkey" PRIMARY KEY ("review_id")
);

-- CreateTable
CREATE TABLE "password_reset_token" (
    "token_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_token_pkey" PRIMARY KEY ("token_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "role_name_key" ON "role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "city_city_name_key" ON "city"("city_name");

-- CreateIndex
CREATE UNIQUE INDEX "payment_transaction_id_key" ON "payment"("transaction_id");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_token_key" ON "password_reset_token"("token");

-- CreateIndex
CREATE INDEX "password_reset_token_token_idx" ON "password_reset_token"("token");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "location" ADD CONSTRAINT "location_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "city"("city_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crossroad_details" ADD CONSTRAINT "crossroad_details_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "location"("location_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hoarding" ADD CONSTRAINT "hoarding_size_id_fkey" FOREIGN KEY ("size_id") REFERENCES "size"("size_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hoarding" ADD CONSTRAINT "hoarding_crossroad_id_fkey" FOREIGN KEY ("crossroad_id") REFERENCES "crossroad_details"("crossroad_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking" ADD CONSTRAINT "booking_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "track_status" ADD CONSTRAINT "track_status_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("booking_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "track_status" ADD CONSTRAINT "track_status_hoarding_id_fkey" FOREIGN KEY ("hoarding_id") REFERENCES "hoarding"("hoarding_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ad_content_image" ADD CONSTRAINT "ad_content_image_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("booking_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ad_content_image" ADD CONSTRAINT "ad_content_image_admin_id_reviewer_fkey" FOREIGN KEY ("admin_id_reviewer") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment" ADD CONSTRAINT "payment_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("booking_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "booking"("booking_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_token" ADD CONSTRAINT "password_reset_token_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
