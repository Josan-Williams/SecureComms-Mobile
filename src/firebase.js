// firebase.js
import { initializeApp }          from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getStorage }             from "firebase/storage";   // NEW

const firebaseConfig = {
  apiKey:            "AIzaSyB4ooFfR0KSmsePDvC8BE-awX1Wor7RbP0",
  authDomain:        "communication-demo-1e1c5.firebaseapp.com",
  projectId:         "communication-demo-1e1c5",
  storageBucket:     "communication-demo-1e1c5.firebasestorage.app",
  messagingSenderId: "436631572740",
  appId:             "1:436631572740:web:aa048d638bd18de575c051",
};

export const app      = initializeApp(firebaseConfig);
export const auth     = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db       = getFirestore(app);
export const storage  = getStorage(app);   // NEW — used by ChatWindow for uploads

// ── getUserProfile ─────────────────────────────────────────────────────────
export async function getUserProfile(firebaseUser, role) {
  const ref  = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data();

  const profile = {
    uid:       firebaseUser.uid,
    name:      firebaseUser.displayName,
    email:     firebaseUser.email,
    photoURL:  firebaseUser.photoURL,
    role,
    createdAt: new Date().toISOString(),
  };
  await setDoc(ref, profile);
  return profile;
}
