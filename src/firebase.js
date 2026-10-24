import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const app = initializeApp({
  apiKey: "AIzaSyAlPgJyKjTNRWM37_DQi7bl6aiIVfdwfro",
  authDomain: "moise-portefolio.firebaseapp.com",
  projectId: "moise-portefolio",
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export async function isAdmin(user) {
  if (!user) return false;
  const token = await user.getIdTokenResult();
  return (
    token.claims.admin === true ||
    (user.email?.toLowerCase() === "mozartkats01@gmail.com" &&
      user.emailVerified)
  );
}
