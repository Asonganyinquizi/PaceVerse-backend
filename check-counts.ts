import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    const userCount = await prisma.user.count();
    const courseCount = await prisma.course.count();
    const notificationCount = await prisma.notification.count();
    console.log(`Users: ${userCount}`);
    console.log(`Courses: ${courseCount}`);
    console.log(`Notifications: ${notificationCount}`);
    
    if (courseCount > 0) {
      const firstCourse = await prisma.course.findFirst();
      console.log('First Course:', firstCourse);
    }
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
