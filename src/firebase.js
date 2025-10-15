import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // ✅ Needed for authentication
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"; // ✅ Add Firestore

const firebaseConfig = {
  apiKey: "AIzaSyDBoXENbW-s-ETxJpnJWfCaHzXApKVrXnU",
  authDomain: "reviewhive-auth.firebaseapp.com",
  projectId: "reviewhive-auth",
  storageBucket: "reviewhive-auth.firebasestorage.app",
  messagingSenderId: "691467307607",
  appId: "1:691467307607:web:24c8fedd689542164e7112",
  measurementId: "G-PWWLWLNTZ7"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app); // ✅ For login/signup
export const analytics = getAnalytics(app); // optional
export const db = getFirestore(app); // ✅ Firestore database

export default app; // optional
