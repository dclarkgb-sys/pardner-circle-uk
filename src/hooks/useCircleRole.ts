import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

export async function useCircleRole(circleId: string) {
  const user = auth.currentUser;
  if (!user) {
    return { isMember: false, isCircleAdmin: false, isGlobalAdmin: false };
  }

  const uid = user.uid;

  // Check membership
  const memberDoc = await getDoc(
    doc(db, "circles", circleId, "members", uid)
  );
  const memberData = memberDoc.exists() ? memberDoc.data() : null;

  // Check circle admin
  const circleDoc = await getDoc(doc(db, "circles", circleId));
  const circleData = circleDoc.data();
  const isCircleAdmin = circleData?.admins?.includes(uid) ?? false;

  // Check global admin (custom claim)
  const token = await user.getIdTokenResult();
  const isGlobalAdmin = token.claims.role === "admin";

  return {
    isMember: !!memberData,
    isCircleAdmin,
    isGlobalAdmin,
  };
}
