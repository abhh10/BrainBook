// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAsbSwiWiWktCkhWAqlkG56plI81CtBcHA",
  authDomain: "brainbook-5b8ce.firebaseapp.com",
  projectId: "brainbook-5b8ce",
  storageBucket: "brainbook-5b8ce.firebasestorage.app",
  messagingSenderId: "357576682645",
  appId: "1:357576682645:web:ee9f84951d6dd6d0823f9c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// After initializeApp and before exports
console.log('Firebase initialized:', app.name);


export const auth = getAuth(app);

export const db = getFirestore(app);

export default app;