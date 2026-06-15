/*
  Warnings:

  - The values [FOLLOWERS,MENTORING,POINTS,RATING,SPECIAL] on the enum `BadgeCategory` will be removed. If these variants are still used in the database, this will fail.
  - The values [FOLLOWER_PLATINUM,FOLLOWER_DIAMOND,MENTOR_PLATINUM,MENTOR_LEGEND,COURSE_BUILDER,COURSE_EXPERT,COURSE_MASTER,COURSE_LEGEND,ENROLLED_EXPLORER,ENROLLED_LEARNER,ENROLLED_SCHOLAR,ENROLLED_MASTER,COMPLETED_FIRST,COMPLETED_ACHIEVER,COMPLETED_EXPERT,COMPLETED_MASTER,COMPLETED_LEGEND,POINTS_100,POINTS_500,POINTS_1000,POINTS_5000,POINTS_10000,HIGHLY_RATED,TOP_RATED,ELITE_RATED,EARLY_ADOPTER,VIP_MEMBER,VERIFIED_EXPERT,COMMUNITY_LEADER,PERFECT_SCORE] on the enum `BadgeType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `image` on the `Badge` table. All the data in the column will be lost.
  - You are about to alter the column `text` on the `Comment` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(1000)`.
  - You are about to alter the column `title` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(200)`.
  - You are about to alter the column `image` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `category` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `hours` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `videoUrl` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `slug` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to alter the column `thumbnail` on the `Course` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `description` on the `Forum` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to drop the column `emoji` on the `ForumMessage` table. All the data in the column will be lost.
  - You are about to drop the column `mediaUrl` on the `ForumMessage` table. All the data in the column will be lost.
  - You are about to drop the column `sticker` on the `ForumMessage` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `ForumMessage` table. All the data in the column will be lost.
  - You are about to alter the column `text` on the `ForumMessage` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(2000)`.
  - You are about to alter the column `review` on the `MentorRating` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(1000)`.
  - You are about to alter the column `field` on the `MentorRating` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `field` on the `MentorshipRequest` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `topic` on the `MentorshipRequest` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(200)`.
  - You are about to alter the column `duration` on the `MentorshipRequest` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `notes` on the `MentorshipRequest` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(1000)`.
  - You are about to alter the column `message` on the `MentorshipRequest` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(1000)`.
  - You are about to alter the column `text` on the `Message` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(2000)`.
  - You are about to alter the column `text` on the `Post` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(2000)`.
  - You are about to alter the column `image` on the `Post` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `videoUrl` on the `Post` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `videoDuration` on the `Post` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `email` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to alter the column `password` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to alter the column `avatar` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `country` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `city` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `phone` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(20)`.
  - You are about to alter the column `firstName` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `lastName` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `bio` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(500)`.
  - You are about to alter the column `field` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to drop the column `isDisplayed` on the `UserBadge` table. All the data in the column will be lost.
  - You are about to drop the column `progress` on the `UserBadge` table. All the data in the column will be lost.
  - You are about to drop the `PushToken` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[slug]` on the table `Course` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `metric` on the `Badge` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('COURSE_RECOMMENDATION', 'MENTOR_RECOMMENDATION', 'SYSTEM');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('MULTIPLE_CHOICE', 'FILL_IN_THE_BLANK', 'ESSAY');

-- CreateEnum
CREATE TYPE "AttemptStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- AlterEnum
BEGIN;
CREATE TYPE "BadgeCategory_new" AS ENUM ('LEARNING', 'TEACHING', 'SOCIAL', 'ACHIEVEMENT', 'COMMUNITY');
ALTER TABLE "Badge" ALTER COLUMN "category" TYPE "BadgeCategory_new" USING ("category"::text::"BadgeCategory_new");
ALTER TYPE "BadgeCategory" RENAME TO "BadgeCategory_old";
ALTER TYPE "BadgeCategory_new" RENAME TO "BadgeCategory";
DROP TYPE "public"."BadgeCategory_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "BadgeType_new" AS ENUM ('ENROLLED_STARTER', 'COURSE_COMPLETER', 'TOP_LEARNER', 'COURSE_CREATOR', 'MENTOR_BRONZE', 'MENTOR_SILVER', 'MENTOR_GOLD', 'FOLLOWER_BRONZE', 'FOLLOWER_SILVER', 'FOLLOWER_GOLD', 'ACTIVITY_STREAK', 'FIRST_POST', 'COMMUNITY_HELPER', 'REVIEW_WRITER');
ALTER TABLE "Badge" ALTER COLUMN "type" TYPE "BadgeType_new" USING ("type"::text::"BadgeType_new");
ALTER TYPE "BadgeType" RENAME TO "BadgeType_old";
ALTER TYPE "BadgeType_new" RENAME TO "BadgeType";
DROP TYPE "public"."BadgeType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "PushToken" DROP CONSTRAINT "PushToken_userId_fkey";

-- AlterTable
ALTER TABLE "Badge" DROP COLUMN "image",
ALTER COLUMN "requirement" SET DATA TYPE TEXT,
DROP COLUMN "metric",
ADD COLUMN     "metric" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Certificate" ADD COLUMN     "certificateNumber" TEXT;

-- AlterTable
ALTER TABLE "Comment" ALTER COLUMN "text" SET DATA TYPE VARCHAR(1000);

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "isFree" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "pdfUrl" VARCHAR(500),
ADD COLUMN     "prerequisiteId" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'Draft',
ADD COLUMN     "structure" VARCHAR(50),
ADD COLUMN     "videoEmbedUrl" VARCHAR(500),
ADD COLUMN     "videoId" VARCHAR(100),
ALTER COLUMN "title" SET DATA TYPE VARCHAR(200),
ALTER COLUMN "image" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "category" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "hours" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "videoUrl" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "slug" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "thumbnail" SET DATA TYPE VARCHAR(500);

-- AlterTable
ALTER TABLE "Enrollment" ADD COLUMN     "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "paidAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Forum" ADD COLUMN     "name" VARCHAR(100),
ALTER COLUMN "description" SET DATA TYPE VARCHAR(500);

-- AlterTable
ALTER TABLE "ForumMember" ADD COLUMN     "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "ForumMessage" DROP COLUMN "emoji",
DROP COLUMN "mediaUrl",
DROP COLUMN "sticker",
DROP COLUMN "type",
ADD COLUMN     "authorId" TEXT,
ALTER COLUMN "text" SET DATA TYPE VARCHAR(2000);

-- AlterTable
ALTER TABLE "MentorRating" ADD COLUMN     "requestId" TEXT,
ALTER COLUMN "review" SET DATA TYPE VARCHAR(1000),
ALTER COLUMN "field" SET DATA TYPE VARCHAR(100);

-- AlterTable
ALTER TABLE "MentorshipRequest" ALTER COLUMN "field" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "topic" SET DATA TYPE VARCHAR(200),
ALTER COLUMN "duration" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "notes" SET DATA TYPE VARCHAR(1000),
ALTER COLUMN "message" SET DATA TYPE VARCHAR(1000);

-- AlterTable
ALTER TABLE "Message" ALTER COLUMN "text" SET DATA TYPE VARCHAR(2000);

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "content" TEXT,
ADD COLUMN     "imageUrl" VARCHAR(500),
ALTER COLUMN "text" SET DATA TYPE VARCHAR(2000),
ALTER COLUMN "image" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "videoUrl" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "videoDuration" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "type" SET DEFAULT 'TEXT';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "address" VARCHAR(255),
ADD COLUMN     "availability" JSONB,
ADD COLUMN     "deviceToken" VARCHAR(500),
ADD COLUMN     "dob" VARCHAR(100),
ADD COLUMN     "experience" VARCHAR(100),
ADD COLUMN     "gender" VARCHAR(50),
ADD COLUMN     "languages" VARCHAR(255),
ADD COLUMN     "prefGroupSession" VARCHAR(100),
ADD COLUMN     "prefHomeTutoring" VARCHAR(100),
ADD COLUMN     "prefOneToOne" VARCHAR(100),
ADD COLUMN     "prefOnline" VARCHAR(100),
ADD COLUMN     "qualification" VARCHAR(255),
ADD COLUMN     "state" VARCHAR(100),
ADD COLUMN     "subjects" VARCHAR(255),
ALTER COLUMN "email" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "password" SET DATA TYPE VARCHAR(255),
ALTER COLUMN "avatar" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "country" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "city" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "phone" SET DATA TYPE VARCHAR(20),
ALTER COLUMN "firstName" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "lastName" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "bio" SET DATA TYPE VARCHAR(500),
ALTER COLUMN "field" SET DATA TYPE VARCHAR(100);

-- AlterTable
ALTER TABLE "UserBadge" DROP COLUMN "isDisplayed",
DROP COLUMN "progress";

-- DropTable
DROP TABLE "PushToken";

-- DropEnum
DROP TYPE "MessageType";

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "message" VARCHAR(500) NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "type" "NotificationType" NOT NULL DEFAULT 'SYSTEM',
    "relatedId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Quiz" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "courseId" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "passingScore" INTEGER NOT NULL DEFAULT 70,
    "timeLimit" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "type" "QuestionType" NOT NULL DEFAULT 'MULTIPLE_CHOICE',
    "points" INTEGER NOT NULL DEFAULT 1,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Option" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" VARCHAR(500) NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserQuizAttempt" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "quizId" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "isPassed" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "status" "AttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',

    CONSTRAINT "UserQuizAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserQuizResponse" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "optionId" TEXT,
    "answerText" TEXT,
    "isCorrect" BOOLEAN,
    "points" INTEGER NOT NULL DEFAULT 0,
    "feedback" VARCHAR(500),

    CONSTRAINT "UserQuizResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Module" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "courseId" TEXT NOT NULL,
    "prerequisiteQuizId" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Draft',
    "videoId" VARCHAR(100),
    "videoEmbedUrl" VARCHAR(500),
    "thumbnailUrl" VARCHAR(500),
    "pdfUrl" VARCHAR(500),

    CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT,
    "videoUrl" VARCHAR(500),
    "duration" INTEGER,
    "order" INTEGER NOT NULL DEFAULT 0,
    "moduleId" TEXT NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CodingLab" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "language" VARCHAR(50) NOT NULL,
    "initialCode" TEXT,
    "testCases" JSONB,
    "moduleId" TEXT NOT NULL,

    CONSTRAINT "CodingLab_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "labId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "result" JSONB,
    "isPassed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoComment" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "text" VARCHAR(1000) NOT NULL,
    "timestamp" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduledSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dateTime" TEXT NOT NULL,
    "student" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduledSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_type_idx" ON "Notification"("type");

-- CreateIndex
CREATE INDEX "Quiz_courseId_idx" ON "Quiz"("courseId");

-- CreateIndex
CREATE INDEX "Quiz_instructorId_idx" ON "Quiz"("instructorId");

-- CreateIndex
CREATE INDEX "Question_quizId_idx" ON "Question"("quizId");

-- CreateIndex
CREATE INDEX "Option_questionId_idx" ON "Option"("questionId");

-- CreateIndex
CREATE INDEX "UserQuizAttempt_userId_idx" ON "UserQuizAttempt"("userId");

-- CreateIndex
CREATE INDEX "UserQuizAttempt_quizId_idx" ON "UserQuizAttempt"("quizId");

-- CreateIndex
CREATE INDEX "UserQuizAttempt_userId_status_idx" ON "UserQuizAttempt"("userId", "status");

-- CreateIndex
CREATE INDEX "UserQuizResponse_attemptId_idx" ON "UserQuizResponse"("attemptId");

-- CreateIndex
CREATE INDEX "UserQuizResponse_questionId_idx" ON "UserQuizResponse"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "Module_prerequisiteQuizId_key" ON "Module"("prerequisiteQuizId");

-- CreateIndex
CREATE INDEX "Module_courseId_idx" ON "Module"("courseId");

-- CreateIndex
CREATE INDEX "Lesson_moduleId_idx" ON "Lesson"("moduleId");

-- CreateIndex
CREATE INDEX "CodingLab_moduleId_idx" ON "CodingLab"("moduleId");

-- CreateIndex
CREATE INDEX "LabSubmission_userId_idx" ON "LabSubmission"("userId");

-- CreateIndex
CREATE INDEX "LabSubmission_labId_idx" ON "LabSubmission"("labId");

-- CreateIndex
CREATE INDEX "VideoComment_lessonId_idx" ON "VideoComment"("lessonId");

-- CreateIndex
CREATE INDEX "VideoComment_authorId_idx" ON "VideoComment"("authorId");

-- CreateIndex
CREATE INDEX "VideoComment_lessonId_timestamp_idx" ON "VideoComment"("lessonId", "timestamp");

-- CreateIndex
CREATE INDEX "ScheduledSession_userId_idx" ON "ScheduledSession"("userId");

-- CreateIndex
CREATE INDEX "Badge_category_idx" ON "Badge"("category");

-- CreateIndex
CREATE INDEX "Badge_rarity_idx" ON "Badge"("rarity");

-- CreateIndex
CREATE INDEX "Certificate_userId_idx" ON "Certificate"("userId");

-- CreateIndex
CREATE INDEX "Certificate_courseId_idx" ON "Certificate"("courseId");

-- CreateIndex
CREATE INDEX "Certificate_issuedAt_idx" ON "Certificate"("issuedAt");

-- CreateIndex
CREATE INDEX "Comment_postId_idx" ON "Comment"("postId");

-- CreateIndex
CREATE INDEX "Comment_authorId_idx" ON "Comment"("authorId");

-- CreateIndex
CREATE INDEX "Comment_postId_createdAt_idx" ON "Comment"("postId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Course_slug_key" ON "Course"("slug");

-- CreateIndex
CREATE INDEX "Course_instructorId_idx" ON "Course"("instructorId");

-- CreateIndex
CREATE INDEX "Course_isPublished_idx" ON "Course"("isPublished");

-- CreateIndex
CREATE INDEX "Course_category_idx" ON "Course"("category");

-- CreateIndex
CREATE INDEX "Course_level_idx" ON "Course"("level");

-- CreateIndex
CREATE INDEX "Course_isPublished_category_idx" ON "Course"("isPublished", "category");

-- CreateIndex
CREATE INDEX "Course_isPublished_level_idx" ON "Course"("isPublished", "level");

-- CreateIndex
CREATE INDEX "Course_isPublished_instructorId_idx" ON "Course"("isPublished", "instructorId");

-- CreateIndex
CREATE INDEX "Course_createdAt_idx" ON "Course"("createdAt");

-- CreateIndex
CREATE INDEX "Course_price_idx" ON "Course"("price");

-- CreateIndex
CREATE INDEX "Enrollment_userId_idx" ON "Enrollment"("userId");

-- CreateIndex
CREATE INDEX "Enrollment_courseId_idx" ON "Enrollment"("courseId");

-- CreateIndex
CREATE INDEX "Enrollment_status_idx" ON "Enrollment"("status");

-- CreateIndex
CREATE INDEX "Enrollment_userId_status_idx" ON "Enrollment"("userId", "status");

-- CreateIndex
CREATE INDEX "Follow_followerId_idx" ON "Follow"("followerId");

-- CreateIndex
CREATE INDEX "Follow_followingId_idx" ON "Follow"("followingId");

-- CreateIndex
CREATE INDEX "Forum_adminId_idx" ON "Forum"("adminId");

-- CreateIndex
CREATE INDEX "Forum_isMuted_idx" ON "Forum"("isMuted");

-- CreateIndex
CREATE INDEX "Forum_createdAt_idx" ON "Forum"("createdAt");

-- CreateIndex
CREATE INDEX "ForumMember_forumId_idx" ON "ForumMember"("forumId");

-- CreateIndex
CREATE INDEX "ForumMember_userId_idx" ON "ForumMember"("userId");

-- CreateIndex
CREATE INDEX "ForumMember_forumId_role_idx" ON "ForumMember"("forumId", "role");

-- CreateIndex
CREATE INDEX "ForumMessage_forumId_idx" ON "ForumMessage"("forumId");

-- CreateIndex
CREATE INDEX "ForumMessage_senderId_idx" ON "ForumMessage"("senderId");

-- CreateIndex
CREATE INDEX "ForumMessage_forumId_createdAt_idx" ON "ForumMessage"("forumId", "createdAt");

-- CreateIndex
CREATE INDEX "MentorRating_mentorId_idx" ON "MentorRating"("mentorId");

-- CreateIndex
CREATE INDEX "MentorRating_studentId_idx" ON "MentorRating"("studentId");

-- CreateIndex
CREATE INDEX "MentorRating_rating_idx" ON "MentorRating"("rating");

-- CreateIndex
CREATE INDEX "MentorRating_mentorId_rating_idx" ON "MentorRating"("mentorId", "rating");

-- CreateIndex
CREATE INDEX "MentorRating_requestId_idx" ON "MentorRating"("requestId");

-- CreateIndex
CREATE INDEX "MentorshipRequest_studentId_idx" ON "MentorshipRequest"("studentId");

-- CreateIndex
CREATE INDEX "MentorshipRequest_mentorId_idx" ON "MentorshipRequest"("mentorId");

-- CreateIndex
CREATE INDEX "MentorshipRequest_status_idx" ON "MentorshipRequest"("status");

-- CreateIndex
CREATE INDEX "MentorshipRequest_field_idx" ON "MentorshipRequest"("field");

-- CreateIndex
CREATE INDEX "MentorshipRequest_mentorId_status_idx" ON "MentorshipRequest"("mentorId", "status");

-- CreateIndex
CREATE INDEX "MentorshipRequest_studentId_status_idx" ON "MentorshipRequest"("studentId", "status");

-- CreateIndex
CREATE INDEX "MentorshipRequest_createdAt_idx" ON "MentorshipRequest"("createdAt");

-- CreateIndex
CREATE INDEX "Message_senderId_idx" ON "Message"("senderId");

-- CreateIndex
CREATE INDEX "Message_receiverId_idx" ON "Message"("receiverId");

-- CreateIndex
CREATE INDEX "Message_senderId_receiverId_idx" ON "Message"("senderId", "receiverId");

-- CreateIndex
CREATE INDEX "Message_receiverId_isRead_idx" ON "Message"("receiverId", "isRead");

-- CreateIndex
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

-- CreateIndex
CREATE INDEX "Post_authorId_idx" ON "Post"("authorId");

-- CreateIndex
CREATE INDEX "Post_type_idx" ON "Post"("type");

-- CreateIndex
CREATE INDEX "Post_isPinned_idx" ON "Post"("isPinned");

-- CreateIndex
CREATE INDEX "Post_createdAt_idx" ON "Post"("createdAt");

-- CreateIndex
CREATE INDEX "Post_authorId_createdAt_idx" ON "Post"("authorId", "createdAt");

-- CreateIndex
CREATE INDEX "Post_isPinned_createdAt_idx" ON "Post"("isPinned", "createdAt");

-- CreateIndex
CREATE INDEX "PostTag_postId_idx" ON "PostTag"("postId");

-- CreateIndex
CREATE INDEX "PostTag_label_idx" ON "PostTag"("label");

-- CreateIndex
CREATE INDEX "Upload_userId_idx" ON "Upload"("userId");

-- CreateIndex
CREATE INDEX "Upload_userId_type_idx" ON "Upload"("userId", "type");

-- CreateIndex
CREATE INDEX "Upload_createdAt_idx" ON "Upload"("createdAt");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_isMentor_idx" ON "User"("isMentor");

-- CreateIndex
CREATE INDEX "User_isTutor_idx" ON "User"("isTutor");

-- CreateIndex
CREATE INDEX "User_isInstructor_idx" ON "User"("isInstructor");

-- CreateIndex
CREATE INDEX "User_field_idx" ON "User"("field");

-- CreateIndex
CREATE INDEX "User_isVip_idx" ON "User"("isVip");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE INDEX "User_role_isMentor_idx" ON "User"("role", "isMentor");

-- CreateIndex
CREATE INDEX "User_role_isInstructor_idx" ON "User"("role", "isInstructor");

-- CreateIndex
CREATE INDEX "UserActivity_userId_idx" ON "UserActivity"("userId");

-- CreateIndex
CREATE INDEX "UserActivity_type_idx" ON "UserActivity"("type");

-- CreateIndex
CREATE INDEX "UserActivity_userId_type_idx" ON "UserActivity"("userId", "type");

-- CreateIndex
CREATE INDEX "UserActivity_userId_createdAt_idx" ON "UserActivity"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "UserActivity_courseId_idx" ON "UserActivity"("courseId");

-- CreateIndex
CREATE INDEX "UserActivity_mentorId_idx" ON "UserActivity"("mentorId");

-- CreateIndex
CREATE INDEX "UserActivity_createdAt_idx" ON "UserActivity"("createdAt");

-- CreateIndex
CREATE INDEX "UserBadge_userId_idx" ON "UserBadge"("userId");

-- CreateIndex
CREATE INDEX "UserBadge_badgeId_idx" ON "UserBadge"("badgeId");

-- CreateIndex
CREATE INDEX "UserBadge_earnedAt_idx" ON "UserBadge"("earnedAt");

-- CreateIndex
CREATE INDEX "UserInterest_userId_idx" ON "UserInterest"("userId");

-- CreateIndex
CREATE INDEX "UserInterest_field_idx" ON "UserInterest"("field");

-- CreateIndex
CREATE INDEX "UserInterest_userId_weight_idx" ON "UserInterest"("userId", "weight");

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_prerequisiteId_fkey" FOREIGN KEY ("prerequisiteId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorRating" ADD CONSTRAINT "MentorRating_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "MentorshipRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Option" ADD CONSTRAINT "Option_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserQuizAttempt" ADD CONSTRAINT "UserQuizAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserQuizAttempt" ADD CONSTRAINT "UserQuizAttempt_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserQuizResponse" ADD CONSTRAINT "UserQuizResponse_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "UserQuizAttempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserQuizResponse" ADD CONSTRAINT "UserQuizResponse_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserQuizResponse" ADD CONSTRAINT "UserQuizResponse_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "Option"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_prerequisiteQuizId_fkey" FOREIGN KEY ("prerequisiteQuizId") REFERENCES "Quiz"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CodingLab" ADD CONSTRAINT "CodingLab_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabSubmission" ADD CONSTRAINT "LabSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabSubmission" ADD CONSTRAINT "LabSubmission_labId_fkey" FOREIGN KEY ("labId") REFERENCES "CodingLab"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoComment" ADD CONSTRAINT "VideoComment_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoComment" ADD CONSTRAINT "VideoComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledSession" ADD CONSTRAINT "ScheduledSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
