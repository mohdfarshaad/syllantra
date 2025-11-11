/*
  Warnings:

  - Added the required column `organization_id` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `organization_id` to the `students` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "attendance" ADD COLUMN     "organization_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "students" ADD COLUMN     "organization_id" TEXT NOT NULL;
