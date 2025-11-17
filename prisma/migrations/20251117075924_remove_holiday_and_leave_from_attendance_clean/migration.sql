/*
  Warnings:

  - You are about to drop the column `holiday_id` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `leave_request_id` on the `attendance` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "attendance" DROP CONSTRAINT "attendance_holiday_id_fkey";

-- DropForeignKey
ALTER TABLE "attendance" DROP CONSTRAINT "attendance_leave_request_id_fkey";

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "holiday_id",
DROP COLUMN "leave_request_id";
