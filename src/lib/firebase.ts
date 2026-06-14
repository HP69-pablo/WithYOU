import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDS10QOpU-E401GjnD0cA5kydL46puwRgk",
  authDomain: "my-pregnancy-journy.firebaseapp.com",
  projectId: "my-pregnancy-journy",
  storageBucket: "my-pregnancy-journy.firebasestorage.app",
  messagingSenderId: "638932276001",
  appId: "1:638932276001:web:70d74d78646d243d2c2460",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
