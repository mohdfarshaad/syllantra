-- CreateEnum
CREATE TYPE "OrganizationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- DropIndex
DROP INDEX "attendance_student_id_timetable_id_date_key";

-- AlterTable
ALTER TABLE "attendance" ADD COLUMN     "class_division_id" TEXT,
ALTER COLUMN "timetable_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "reviewNote" VARCHAR(300),
ADD COLUMN     "status" "OrganizationStatus" NOT NULL DEFAULT 'APPROVED';

-- CreateIndex
CREATE INDEX "attendance_organization_id_date_idx" ON "attendance"("organization_id", "date");

-- CreateIndex
CREATE INDEX "attendance_class_division_id_date_idx" ON "attendance"("class_division_id", "date");

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_class_division_id_fkey" FOREIGN KEY ("class_division_id") REFERENCES "class_divisions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
