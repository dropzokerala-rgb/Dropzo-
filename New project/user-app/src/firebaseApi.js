import { signInAnonymously, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function ensureUserSession({ name, phone, role = "customer" }) {
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const uid = auth.currentUser.uid;
  const payload = {
    name,
    phone,
    role,
    updatedAt: serverTimestamp()
  };

  await setDoc(
    doc(db, "users", uid),
    {
      ...payload,
      createdAt: serverTimestamp()
    },
    { merge: true }
  );

  return { id: uid, ...payload };
}

export async function loadUserProfile(uid) {
  if (!uid) {
    return null;
  }

  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();
  return {
    name: data.name || "",
    phone: data.phone || "",
    role: data.role || "customer"
  };
}

export async function updateUserProfile(uid, updates) {
  await setDoc(
    doc(db, "users", uid),
    {
      ...updates,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return loadUserProfile(uid);
}

export async function logoutUser() {
  await signOut(auth);
}
