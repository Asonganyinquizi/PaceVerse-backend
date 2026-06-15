-- CreateTable
CREATE TABLE "MentorshipResponse" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "mentorId" TEXT NOT NULL,
    "message" VARCHAR(1000),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorshipResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MentorshipResponse_requestId_idx" ON "MentorshipResponse"("requestId");

-- CreateIndex
CREATE INDEX "MentorshipResponse_mentorId_idx" ON "MentorshipResponse"("mentorId");

-- CreateIndex
CREATE UNIQUE INDEX "MentorshipResponse_requestId_mentorId_key" ON "MentorshipResponse"("requestId", "mentorId");

-- AddForeignKey
ALTER TABLE "MentorshipResponse" ADD CONSTRAINT "MentorshipResponse_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "MentorshipRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorshipResponse" ADD CONSTRAINT "MentorshipResponse_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
