import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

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
    stream: 'engineering',
    name: 'Operating Systems',
    code: 'CS301',
    professor: 'Prof. Michael Chen',
    rating: 4.2,
    reviewCount: 18,
    tags: { difficulty: 'Medium', workload: 'Moderate', style: 'Interactive' },
    reviews: []
  },
  // Add all other courses
];

const uploadCourses = async () => {
  const colRef = collection(db, "courses");
  for (const course of courses) {
    await addDoc(colRef, course);
  }
  console.log("Courses uploaded!");
};

uploadCourses();
