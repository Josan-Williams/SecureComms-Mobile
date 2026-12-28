// contexts/UserContext.jsx
// Updated: adds a live Firestore listener on the signed-in user's own
// document. This means if an admin changes someone's role from the
// Directory panel, that user's UI updates immediately without a refresh.

import { createContext, useContext, useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot }    from "firebase/firestore";
import { auth, db, getUserProfile } from "../firebase";

// ── Role assignment ────────────────────────────────────────────────────────
// Only used on FIRST login to set the initial role.
// After that, the role lives in Firestore and is managed via the Directory.
const ADMIN_EMAILS = [
  "kjcleitch@gmail.com",  // ← your admin email(s)
];

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let profileUnsub = null;

    const authUnsub = onAuthStateChanged(auth, async (firebaseUser) => {
      // Clean up any previous profile listener
      if (profileUnsub) { profileUnsub(); profileUnsub = null; }

      if (firebaseUser) {
        // Determine role for first-time users only
        const role    = ADMIN_EMAILS.includes(firebaseUser.email) ? "admin" : "student";
        const profile = await getUserProfile(firebaseUser, role);
        setCurrentUser(profile);
        setAuthLoading(false);

        // ── Live listener on this user's Firestore doc ────────────────
        // If an admin updates their role, setCurrentUser fires and every
        // component reading useUser() re-renders with the new role.
        profileUnsub = onSnapshot(doc(db, "users", firebaseUser.uid), (snap) => {
          if (snap.exists()) setCurrentUser(snap.data());
        });
      } else {
        setCurrentUser(null);
        setAuthLoading(false);
      }
    });

    return () => {
      authUnsub();
      if (profileUnsub) profileUnsub();
    };
  }, []);

  return (
    <UserContext.Provider value={{ currentUser, setCurrentUser, authLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
