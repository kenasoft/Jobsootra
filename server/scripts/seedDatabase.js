import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Job from '../models/Job.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jobsootra');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create sample users
    const employer = await User.create({
      name: 'Tech Corp',
      email: 'employer@techcorp.com',
      password: 'password123',
      role: 'employer',
      company: {
        name: 'Tech Corp',
        website: 'https://techcorp.com',
        description: 'Leading technology company'
      }
    });

    const jobseeker = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'jobseeker',
      profile: {
        phone: '+1234567890',
        location: 'New York, NY',
        bio: 'Experienced software developer',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
        experience: '5 years'
      }
    });

    console.log('✅ Created sample users');

    // Create sample jobs
    const jobs = await Job.create([
      {
        title: 'Senior Full Stack Developer',
        company: 'Tech Corp',
        description: 'We are looking for an experienced full stack developer to join our team.',
        requirements: [
          '5+ years of experience in web development',
          'Strong knowledge of React and Node.js',
          'Experience with MongoDB',
          'Good communication skills'
        ],
        responsibilities: [
          'Develop and maintain web applications',
          'Collaborate with cross-functional teams',
          'Write clean, maintainable code',
          'Participate in code reviews'
        ],
        location: 'New York, NY',
        locationType: 'hybrid',
        employmentType: 'full-time',
        salary: {
          min: 100000,
          max: 150000,
          currency: 'USD'
        },
        skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
        experience: { min: 5, max: 10 },
        category: 'Software Development',
        postedBy: employer._id,
        status: 'active'
      },
      {
        title: 'Frontend Developer',
        company: 'Tech Corp',
        description: 'Join our frontend team to build amazing user interfaces.',
        requirements: [
          '3+ years of React experience',
          'Strong CSS skills',
          'Experience with modern frontend tools'
        ],
        responsibilities: [
          'Build responsive web applications',
          'Implement UI/UX designs',
          'Optimize application performance'
        ],
        location: 'San Francisco, CA',
        locationType: 'remote',
        employmentType: 'full-time',
        salary: {
          min: 80000,
          max: 120000,
          currency: 'USD'
        },
        skills: ['React', 'CSS', 'JavaScript', 'HTML'],
        experience: { min: 3, max: 7 },
        category: 'Software Development',
        postedBy: employer._id,
        status: 'active'
      },
      {
        title: 'Backend Developer',
        company: 'Tech Corp',
        description: 'Build scalable backend systems and APIs.',
        requirements: [
          'Strong Node.js experience',
          'Database design skills',
          'API development experience'
        ],
        responsibilities: [
          'Design and implement APIs',
          'Optimize database queries',
          'Ensure system security'
        ],
        location: 'Austin, TX',
        locationType: 'onsite',
        employmentType: 'full-time',
        salary: {
          min: 90000,
          max: 130000,
          currency: 'USD'
        },
        skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL'],
        experience: { min: 4, max: 8 },
        category: 'Software Development',
        postedBy: employer._id,
        status: 'active'
      },
      {
        title: 'UI/UX Designer',
        company: 'Tech Corp',
        description: 'Create beautiful and intuitive user experiences.',
        requirements: [
          'Portfolio of design work',
          'Proficiency in Figma',
          'Understanding of user-centered design'
        ],
        responsibilities: [
          'Design user interfaces',
          'Create wireframes and prototypes',
          'Conduct user research'
        ],
        location: 'Remote',
        locationType: 'remote',
        employmentType: 'full-time',
        salary: {
          min: 70000,
          max: 110000,
          currency: 'USD'
        },
        skills: ['Figma', 'Adobe XD', 'Sketch', 'User Research'],
        experience: { min: 2, max: 5 },
        category: 'Design',
        postedBy: employer._id,
        status: 'active'
      }
    ]);

    console.log(`✅ Created ${jobs.length} sample jobs`);

    console.log('\n📊 Database seeded successfully!');
    console.log('\n👤 Sample Accounts:');
    console.log('   Employer: employer@techcorp.com / password123');
    console.log('   Job Seeker: john@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
