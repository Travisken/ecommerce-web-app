import { NextRequest, NextResponse } from "next/server";
import { adminAuth, requireAdmin } from "../../../../lib/firebaseAdmin";

// GET /api/admin/users -> paginated list of all Firebase Auth users
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const pageToken = req.nextUrl.searchParams.get("pageToken") || undefined;
    const result = await adminAuth.listUsers(100, pageToken);

    const users = result.users.map((u) => ({
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      photoURL: u.photoURL,
      disabled: u.disabled,
      admin: u.customClaims?.admin === true,
      createdAt: u.metadata.creationTime,
      lastSignIn: u.metadata.lastSignInTime,
    }));

    return NextResponse.json({ users, nextPageToken: result.pageToken || null });
  } catch (err) {
    console.error("GET /api/admin/users error", err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
