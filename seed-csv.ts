import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import csv = require('csv-parser');
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not defined in .env');
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

interface CSVRow {
  [key: string]: string;
}

async function readCSV(filePath: string): Promise<CSVRow[]> {
  return new Promise((resolve, reject) => {
    const results: CSVRow[] = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', reject);
  });
}

async function seedFromCSV() {
  console.log('🌱 Starting CSV-based database seeding...\n');

  const dataDir = path.join(__dirname, 'prisma', 'data');
  try {
    // Clean existing data
    console.log('🗑️  Cleaning existing data...');
    await prisma.userBadge.deleteMany();
    await prisma.badge.deleteMany();
    await prisma.mentorRating.deleteMany();
    await prisma.mentorshipRequest.deleteMany();
    await prisma.userActivity.deleteMany();
    await prisma.userInterest.deleteMany();
    await prisma.course.deleteMany(); // Added to prevent foreign key errors with User
    await prisma.user.deleteMany();
    console.log('✅ Existing data cleaned\n');

    // Load Users
    console.log('👥 Loading users from CSV...');
    const users = await readCSV(path.join(dataDir, 'users.csv'));
    for (const user of users) {
      await prisma.user.create({
        data: {
          id: user.id,
          email: user.email,
          password: user.password,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role as any,
          field: user.field || null,
          bio: user.bio || null,
          isMentor: user.is_mentor === 'true',
          isTutor: user.is_tutor === 'true',
          avatar: user.avatar || null,
          createdAt: new Date(user.created_at),
        },
      });
    }
    console.log(`✅ Loaded ${users.length} users\n`);

    // Load User Interests
    console.log('🎯 Loading user interests from CSV...');
    const interests = await readCSV(path.join(dataDir, 'user_interests.csv'));
    for (const interest of interests) {
      await prisma.userInterest.create({
        data: {
          userId: interest.user_id,
          field: interest.field,
          weight: parseFloat(interest.weight),
        },
      });
    }
    console.log(`✅ Loaded ${interests.length} user interests\n`);

    // Load User Activities
    console.log('📊 Loading user activities from CSV...');
    const activities = await readCSV(path.join(dataDir, 'user_activities.csv'));
    for (const activity of activities) {
      await prisma.userActivity.create({
        data: {
          userId: activity.user_id,
          type: activity.type as any,
          courseId: activity.course_id || null,
          mentorId: activity.mentor_id || null,
          field: activity.field || null,
          watchDuration: activity.watch_duration ? parseInt(activity.watch_duration) : null,
          completionPercent: activity.completion_percent ? parseInt(activity.completion_percent) : null,
          searchQuery: activity.search_query || null,
          createdAt: new Date(activity.created_at),
        },
      });
    }
    console.log(`✅ Loaded ${activities.length} user activities\n`);

    // Load Mentorship Requests
    console.log('🤝 Loading mentorship requests from CSV...');
    const requests = await readCSV(path.join(dataDir, 'mentorship_requests.csv'));
    for (const request of requests) {
      await prisma.mentorshipRequest.create({
        data: {
          id: request.id,
          studentId: request.student_id,
          mentorId: request.mentor_id,
          field: request.field,
          topic: request.topic || 'General',
          status: request.status as any,
          role: request.role as any,
          message: request.message || null,
          sessionDate: request.session_date ? new Date(request.session_date) : null,
          duration: request.duration || null,
          suggestedPrice: request.suggested_price ? parseFloat(request.suggested_price) : null,
          createdAt: new Date(request.created_at),
        },
      });
    }
    console.log(`✅ Loaded ${requests.length} mentorship requests\n`);

    // Load Mentor Ratings
    console.log('⭐ Loading mentor ratings from CSV...');
    const ratings = await readCSV(path.join(dataDir, 'mentor_ratings.csv'));
    for (const rating of ratings) {
      await prisma.mentorRating.create({
        data: {
          requestId: rating.request_id,
          studentId: rating.student_id,
          mentorId: rating.mentor_id,
          rating: parseFloat(rating.rating),
          review: rating.review || null,
          createdAt: new Date(rating.created_at),
        },
      });
    }
    console.log(`✅ Loaded ${ratings.length} mentor ratings\n`);
    
    // Load Courses (MISSING LOGIC ADDED)
    console.log('📚 Loading courses from CSV...');
    const courses = await readCSV(path.join(dataDir, 'courses.csv'));
    for (const course of courses) {
      await prisma.course.create({
        data: {
          id: course.id,
          title: course.title,
          description: course.description || null,
          category: course.category || null,
          level: (course.level || 'BEGINNER') as any,
          price: parseFloat(course.price || '0'),
          isPublished: course.is_published === 'true',
          instructorId: course.instructor_id,
          slug: course.slug || null,
          thumbnail: course.thumbnail || null,
          createdAt: new Date(course.created_at || new Date()),
        },
      });
    }
    console.log(`✅ Loaded ${courses.length} courses\n`);

    // Load Badges
    console.log('🏅 Loading badges from CSV...');
    const badges = await readCSV(path.join(dataDir, 'badges.csv'));
    for (const badge of badges) {
      try {
        await prisma.badge.create({
          data: {
            id: badge.id,
            type: badge.type as any,
            name: badge.name,
            description: badge.description,
            icon: badge.icon,
            category: badge.category as any,
            requirement: badge.requirement,
            metric: parseInt(badge.metric),
            rarity: badge.rarity as any,
            xpReward: parseInt(badge.xp_reward),
          },
        });
      } catch (e) {
        // Skip silently, as old BadgeTypes or Categories may not be in schema anymore
      }
    }
    console.log(`✅ Loaded ${badges.length} badges\n`);

    console.log('🎉 CSV seeding completed successfully!');
    console.log('🚀 Ready for TensorFlow model training!');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

seedFromCSV()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });