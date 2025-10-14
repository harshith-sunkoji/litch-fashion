// src/lib/auth.tsx
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { updateProfile, User } from "firebase/auth";
import { firestore } from "../lib/firebaseConfig";

interface CreateUserOptions {
  userName: string;
  mobileNumber?: string | number;
}

/**
 * Create a Firestore user doc with uid as doc id.
 * Ensures username saved as lowercase and mobileNumber as number.
 */
export async function createUserDoc(
  user: User | null,
  { userName, mobileNumber }: CreateUserOptions
): Promise<void> {
  if (!user || !user.uid) return;
  const docRef = doc(firestore, "users", user.uid);

  const payload = {
    createdAt: serverTimestamp(),
    userName: String(userName).toLowerCase(),
    mobileNumber: mobileNumber ? Number(mobileNumber) : null,
    email: user.email ?? null,
  };

  await setDoc(docRef, payload, { merge: true });

  // Optionally update displayName on Firebase Auth profile
  try {
    await updateProfile(user, { displayName: String(userName).toLowerCase() });
  } catch (err) {
    // non-fatal
    console.warn("updateProfile failed", err);
  }
}

/** Password regex checker: at least one upper, lower, number, special, min length 8 */
export function passwordMeetsStandard(password: string): boolean {
  if (!password || password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>_\-\\[\]\/;'+=~`]/.test(password);
  return hasUpper && hasLower && hasNumber && hasSpecial;
}
