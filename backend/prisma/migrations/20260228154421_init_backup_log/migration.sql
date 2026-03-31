/*
  Warnings:

  - You are about to drop the `password_reset_token` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "password_reset_token" DROP CONSTRAINT "password_reset_token_user_id_fkey";

-- DropTable
DROP TABLE "password_reset_token";

-- CreateTable
CREATE TABLE "backup_logs" (
    "id" SERIAL NOT NULL,
    "backup_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" VARCHAR(20) NOT NULL,
    "file_location" TEXT,
    "error_message" TEXT,
    "trigger_source" VARCHAR(50) NOT NULL DEFAULT 'auto',

    CONSTRAINT "backup_logs_pkey" PRIMARY KEY ("id")
);
