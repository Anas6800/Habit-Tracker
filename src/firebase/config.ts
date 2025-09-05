import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

// Firebase configuration for habit-tracker-dashboard-f5db1
const firebaseConfig = {
  apiKey: "AIzaSyAslal9FHq5_qnbvDlxjnNvjY2nsW7msso",
  authDomain: "habit-tracker-dashboard-f5db1.firebaseapp.com",
  projectId: "habit-tracker-dashboard-f5db1",
  storageBucket: "habit-tracker-dashboard-f5db1.firebasestorage.app",
  messagingSenderId: "418212513010",
  appId: "1:418212513010:web:a48e53d5021da7185b3c6b",
  measurementId: "G-WGN2L0BQ19"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore with long polling for better compatibility
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
});

export default app;
