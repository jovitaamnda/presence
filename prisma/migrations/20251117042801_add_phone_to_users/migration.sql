/*
  Warnings:

  - You are about to drop the column `email_verified_at` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `profile_photo_path` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `profile_photo_url` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `remember_token` on the `users` table. All the data in the column will be lost.
  - You are about to drop the `cache` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `cache_locks` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `epics` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `failed_jobs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `job_batches` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `jobs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `media` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `migrations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `model_has_permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `model_has_roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `notifications` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `password_reset_tokens` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `project_members` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `projects` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `role_has_permissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `roles` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sessions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `sub_tickets` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ticket_comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ticket_dependencies` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ticket_histories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ticket_statuses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tickets` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `created_at` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "epics" DROP CONSTRAINT "epics_project_id_fkey";

-- DropForeignKey
ALTER TABLE "model_has_permissions" DROP CONSTRAINT "model_has_permissions_permission_id_fkey";

-- DropForeignKey
ALTER TABLE "model_has_roles" DROP CONSTRAINT "model_has_roles_role_id_fkey";

-- DropForeignKey
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_project_id_fkey";

-- DropForeignKey
ALTER TABLE "project_members" DROP CONSTRAINT "project_members_user_id_fkey";

-- DropForeignKey
ALTER TABLE "role_has_permissions" DROP CONSTRAINT "role_has_permissions_permission_id_fkey";

-- DropForeignKey
ALTER TABLE "role_has_permissions" DROP CONSTRAINT "role_has_permissions_role_id_fkey";

-- DropForeignKey
ALTER TABLE "sub_tickets" DROP CONSTRAINT "sub_tickets_user_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_comments" DROP CONSTRAINT "ticket_comments_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_comments" DROP CONSTRAINT "ticket_comments_user_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_dependencies" DROP CONSTRAINT "ticket_dependencies_depends_on_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_dependencies" DROP CONSTRAINT "ticket_dependencies_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_histories" DROP CONSTRAINT "ticket_histories_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_histories" DROP CONSTRAINT "ticket_histories_ticket_status_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_histories" DROP CONSTRAINT "ticket_histories_user_id_fkey";

-- DropForeignKey
ALTER TABLE "ticket_statuses" DROP CONSTRAINT "ticket_statuses_project_id_fkey";

-- DropForeignKey
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_epic_id_fkey";

-- DropForeignKey
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_project_id_fkey";

-- DropForeignKey
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_ticket_status_id_fkey";

-- DropForeignKey
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_user_id_fkey";

-- AlterTable
ALTER TABLE "activity_log" ALTER COLUMN "action" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "holiday" ALTER COLUMN "name" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "leave_request" ALTER COLUMN "type" SET DATA TYPE TEXT,
ALTER COLUMN "status" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "email_verified_at",
DROP COLUMN "profile_photo_path",
DROP COLUMN "profile_photo_url",
DROP COLUMN "remember_token",
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'employee',
ALTER COLUMN "name" SET DATA TYPE TEXT,
ALTER COLUMN "email" SET DATA TYPE TEXT,
ALTER COLUMN "password" SET DATA TYPE TEXT,
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" SET NOT NULL,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- DropTable
DROP TABLE "cache";

-- DropTable
DROP TABLE "cache_locks";

-- DropTable
DROP TABLE "epics";

-- DropTable
DROP TABLE "failed_jobs";

-- DropTable
DROP TABLE "job_batches";

-- DropTable
DROP TABLE "jobs";

-- DropTable
DROP TABLE "media";

-- DropTable
DROP TABLE "migrations";

-- DropTable
DROP TABLE "model_has_permissions";

-- DropTable
DROP TABLE "model_has_roles";

-- DropTable
DROP TABLE "notifications";

-- DropTable
DROP TABLE "password_reset_tokens";

-- DropTable
DROP TABLE "permissions";

-- DropTable
DROP TABLE "project_members";

-- DropTable
DROP TABLE "projects";

-- DropTable
DROP TABLE "role_has_permissions";

-- DropTable
DROP TABLE "roles";

-- DropTable
DROP TABLE "sessions";

-- DropTable
DROP TABLE "sub_tickets";

-- DropTable
DROP TABLE "ticket_comments";

-- DropTable
DROP TABLE "ticket_dependencies";

-- DropTable
DROP TABLE "ticket_histories";

-- DropTable
DROP TABLE "ticket_statuses";

-- DropTable
DROP TABLE "tickets";
