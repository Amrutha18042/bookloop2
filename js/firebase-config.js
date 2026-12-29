// ==========================================================================
// Firebase Configuration (BookLoop)
// ==========================================================================
// Replace the placeholder values below with your own Firebase project config.
// You can find these in:
// Firebase Console -> Project Settings -> Your apps -> Web app (</>)
// Make sure "Email/Password" is enabled under:
// Firebase Console -> Authentication -> Sign-in method
// ==========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAgIKjMFb43Xdp8v5lKpMK03bGTNwZGJaw",
  authDomain: "miniproject-1b8d0.firebaseapp.com",
  projectId: "miniproject-1b8d0",
  storageBucket: "miniproject-1b8d0.firebasestorage.app",
  messagingSenderId: "762531054045",
  appId: "1:762531054045:web:8e18fb831a3c602e603634",
  measurementId: "G-RNGHMQC6S6"
};

// Detects whether the placeholder values have been replaced with real credentials.
export const isFirebaseConfigured =
  firebaseConfig.apiKey !== "YOUR_API_KEY" &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID";

let app = null;
let auth = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
}

export { app, auth };
