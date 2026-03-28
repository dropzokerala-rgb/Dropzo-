import { signInAnonymously, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function ensureRiderSession({ name, phone, role = "rider" }) {
  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const uid = auth.currentUser.uid;
  await setDoc(
    doc(db, "users", uid),
    {
      name,
      phone,
      role,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp()
    },
    { merge: true }
  );

  return { id: uid, name, phone, role };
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
    role: data.role || "rider"
  };
}

export async function logoutRider() {
  await signOut(auth);
}
