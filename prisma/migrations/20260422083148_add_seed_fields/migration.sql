/*
  Warnings:

  - You are about to drop the column `name` on the `Forum` table. All the data in the column will be lost.
  - Added the required column `firstName` to the `Forum` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lastName` to the `Forum` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "EnrollmentStatus" ADD VALUE 'ACTIVE';
ALTER TYPE "EnrollmentStatus" ADD VALUE 'DROPPED';

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "slug" TEXT,
ADD COLUMN     "thumbnail" TEXT;

-- AlterTable
ALTER TABLE "Enrollment" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Forum" DROP COLUMN "name",
ADD COLUMN     "firstName" TEXT NOT NULL,
ADD COLUMN     "lastName" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "ForumMessage" ADD COLUMN     "content" TEXT;

-- AlterTable
ALTER TABLE "MentorshipRequest" ADD COLUMN     "message" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "field" TEXT;
