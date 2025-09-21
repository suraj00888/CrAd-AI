import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCrXzwDO60Q2vj_JUYfmNwh6Spi-yNbGYg",
  authDomain: "crad-ai.firebaseapp.com",
  projectId: "crad-ai",
  storageBucket: "crad-ai.firebasestorage.app",
  messagingSenderId: "779205523642",
  appId: "1:779205523642:web:9b9b182fb7f7a0673c2a83",
  measurementId: "G-5S5J2H99T5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;