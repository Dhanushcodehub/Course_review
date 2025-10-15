// uploadCourses.js
import admin from 'firebase-admin';
import serviceAccount from './serviceAccountKey.json' assert { type: 'json' };

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Example course data
const courses = [
  {
    stream: 'engineering',
    name: 'Data Structures & Algorithms',
    code: 'CS201',
    professor: 'Dr. Sarah Johnson',
    rating: 4.5,
    reviewCount: 24,
    tags: { difficulty: 'Hard', workload: 'Heavy', style: 'Lecture' },
    reviews: []
  },
  {
    stream: 'medical',
    name: 'Anatomy',
    code: 'MED101',
    professor: 'Dr. Robert Taylor',
    rating: 4.6,
    reviewCount: 32,
    tags: { difficulty: 'Hard', workload: 'Heavy', style: 'Lecture' },
    reviews: []
  }
  // Add more courses here
];

async function uploadCourses() {
  for (const course of courses) {
    try {
      await db.collection('courses').doc(course.code).set(course);
      console.log(`Uploaded: ${course.name}`);
    } catch (error) {
      console.error('Error uploading course:', course.name, error);
    }
  }
  console.log('All courses uploaded!');
}

uploadCourses();
