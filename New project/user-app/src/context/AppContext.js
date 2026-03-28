import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { loadUserProfile } from "../firebaseApi";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [isReady, setIsReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [backendUrl, setBackendUrl] = useState(process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:5050");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (session) => {
      setFirebaseUser(session);

      if (session) {
        const storedProfile = await loadUserProfile(session.uid);
        setProfile(storedProfile);
      } else {
        setProfile(null);
      }

      setIsReady(true);
    });

    return unsubscribe;
  }, []);

  const value = {
    isReady,
    backendUrl,
    setBackendUrl,
    firebaseUser,
    profile,
    setProfile,
    user: firebaseUser && profile ? { id: firebaseUser.uid, ...profile } : null
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
