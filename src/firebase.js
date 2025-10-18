import { initializeApp } from "firebase/app";
import { getAuth , createUserWithEmailAndPassword  } from "firebase/auth";
import { getFirestore ,setDoc } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyA4I5zYtO2eW7d6i-frBpT__CIqqKOvzOQ",
  authDomain: "smit-hackathon-2b89b.firebaseapp.com",
  projectId: "smit-hackathon-2b89b",
  storageBucket: "smit-hackathon-2b89b.firebasestorage.app",
  messagingSenderId: "712168298997",
  appId: "1:712168298997:web:29148044454c44f0e828bc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);