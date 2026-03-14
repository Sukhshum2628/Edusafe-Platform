import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDHxayVBKI1YtmJJpEA_o1HqyqhHd9qpOw",
  authDomain: "edusafe-613b7.firebaseapp.com",
  databaseURL: "https://edusafe-613b7-default-rtdb.firebaseio.com",
  projectId: "edusafe-613b7",
  storageBucket: "edusafe-613b7.firebasestorage.app",
  messagingSenderId: "751799081400",
  appId: "1:751799081400:web:36ab0f84b87bcf8fe7974d"
};

const app = initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
