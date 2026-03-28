import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { loadUserProfile } from "../firebaseApi";

const RiderContext = createContext(null);

export function RiderProvider({ children }) {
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
    profile,
    setProfile,
    backendUrl,
    setBackendUrl,
    rider: firebaseUser && profile ? { id: firebaseUser.uid, ...profile } : null
  };

  return <RiderContext.Provider value={value}>{children}</RiderContext.Provider>;
}

export function useRiderApp() {
  return useContext(RiderContext);
}
