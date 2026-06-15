import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class LiveSessionsService {
  constructor(private prisma: PrismaService) {}

  async createSession(tutorId: string, data: any) {
    const sessionId = `session-${Date.now()}`;
    const link = data.link || `http://localhost:3000/student-dashboard/sessions/${sessionId}`;
    
    return this.prisma.liveSession.create({
      data: {
        id: sessionId,
        tutorId,
        title: data.title,
        description: data.description,
        scheduledTime: data.scheduledTime ? new Date(data.scheduledTime) : null,
        duration: data.duration?.toString() || '60',
        maxStudents: parseInt(data.maxStudents) || 50,
        isInstant: data.isInstant ?? false,
        link: link,
        status: data.isInstant ? 'Live' : 'Scheduled',
      },
    });
  }

  async getSessionsByTutor(tutorId: string) {
    return this.prisma.liveSession.findMany({
      where: { tutorId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveSessions() {
    return this.prisma.liveSession.findMany({
      where: {
        status: {
          not: 'Ended'
        }
      },
      include: {
        tutor: { select: { id: true, firstName: true, lastName: true, avatar: true } }
      },
      orderBy: { scheduledTime: 'asc' },
    });
  }

  async getRelevantSessions(userId: string) {
    // Get tutors the user is following
    const followings = await this.prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true }
    });
    const followingIds = followings.map(f => f.followingId);

    // Get instructors from enrolled courses
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { instructorId: true } } }
    });
    const enrolledInstructorIds = enrollments.map(e => e.course?.instructorId).filter(Boolean);

    // Get assigned mentors/tutors from mentorship requests
    const mentorships = await this.prisma.mentorshipRequest.findMany({
      where: { studentId: userId, mentorId: { not: null } },
      select: { mentorId: true }
    });
    const mentorIds = mentorships.map(m => m.mentorId).filter(Boolean);

    // Combine all IDs
    const relevantTutorIds = [...new Set([...followingIds, ...enrolledInstructorIds, ...mentorIds])];

    if (relevantTutorIds.length === 0) {
      return [];
    }

    return this.prisma.liveSession.findMany({
      where: {
        status: { not: 'Ended' },
        tutorId: { in: relevantTutorIds as string[] }
      },
      include: {
        tutor: { select: { id: true, firstName: true, lastName: true, avatar: true } }
      },
      orderBy: { scheduledTime: 'asc' },
    });
  }

  async getSessionById(sessionId: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: { tutor: { select: { id: true, firstName: true, lastName: true, role: true, avatar: true } } },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async getStudentLiveDashboard(userId: string) {
    // 1. Get the student and their interests
    const student = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { interests: true },
    });
    if (!student) throw new NotFoundException('Student not found');
    const studentInterests = student.interests.map(i => i.field);

    // 2. Get affiliated mentors (where mentorship request is assigned to them)
    // Assuming status is not strictly required since mentorship might not have a 'status' or just checks for mentorId
    const mentorships = await this.prisma.mentorshipRequest.findMany({
      where: { studentId: userId, mentorId: { not: null } },
      select: { mentorId: true }
    });
    const affiliatedMentorIds = mentorships.map(m => m.mentorId).filter(Boolean);

    // 3. Fetch affiliated ongoing (Live)
    const affiliatedOngoing = affiliatedMentorIds.length > 0 ? await this.prisma.liveSession.findMany({
      where: {
        tutorId: { in: affiliatedMentorIds as string[] },
        status: 'Live',
      },
      include: { tutor: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } } },
      orderBy: { scheduledTime: 'asc' },
    }) : [];

    // 4. Fetch affiliated upcoming (Scheduled)
    const affiliatedUpcoming = affiliatedMentorIds.length > 0 ? await this.prisma.liveSession.findMany({
      where: {
        tutorId: { in: affiliatedMentorIds as string[] },
        status: 'Scheduled',
      },
      include: { tutor: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } } },
      orderBy: { scheduledTime: 'asc' },
    }) : [];

    // 5. Fetch discover sessions (Not affiliated, Role Mentor or Tutor, Same interest)
    // We get the tutors who match interests
    const matchingTutors = studentInterests.length > 0 ? await this.prisma.userInterest.findMany({
      where: { field: { in: studentInterests } },
      select: { userId: true },
    }) : [];
    
    const matchingTutorIds = [...new Set(matchingTutors.map(t => t.userId))].filter(
      id => !affiliatedMentorIds.includes(id) && id !== userId
    );

    const discover: any[] = [];
    if (matchingTutorIds.length > 0) {
      const discoverSessions = await this.prisma.liveSession.findMany({
        where: {
          tutorId: { in: matchingTutorIds },
          status: { in: ['Live', 'Scheduled'] },
          tutor: {
            role: { in: ['MENTOR', 'TUTOR'] },
          }
        },
        include: { tutor: { select: { id: true, firstName: true, lastName: true, avatar: true, role: true } } },
        orderBy: { scheduledTime: 'asc' },
        take: 10,
      });
      discover.push(...discoverSessions);
    }

    return {
      studentName: student.firstName || 'Student',
      affiliatedOngoing,
      affiliatedUpcoming,
      discover: discover.map((session: any) => ({
        ...session,
        isFree: true,
      }))
    };
  }

  async updateSessionStatus(sessionId: string, status: string) {
    return this.prisma.liveSession.update({
      where: { id: sessionId },
      data: { status },
    });
  }
}
