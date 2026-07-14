// Run with: node scripts/setAdmin.mjs someone@example.com
// Grants the `admin: true` custom claim so they can access /admin and the
// admin API routes. Run again with --revoke to remove it.
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import "dotenv/config";

const [, , email, flag] = process.argv;
if (!email) {
  console.error("Usage: node scripts/setAdmin.mjs someone@example.com [--revoke]");
  process.exit(1);
}

const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey,
  }),
});

const auth = getAuth();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { admin: flag !== "--revoke" });

console.log(
  flag === "--revoke"
    ? `Revoked admin from ${email}`
    : `Granted admin to ${email}`
);
console.log("They must sign out and back in for the change to take effect.");
process.exit(0);
