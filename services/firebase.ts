

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDRUhDItpQXcFfaxc39bGQ_9syhir6WhQ4",
  authDomain: "spoonai-86a91.firebaseapp.com",
  projectId: "spoonai-86a91",
  storageBucket: "spoonai-86a91.firebasestorage.app",
  messagingSenderId: "646733354951",
  appId: "1:646733354951:web:a6e44f45862aaceb55ebe2",
  measurementId: "G-QKPQWVN5HM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };