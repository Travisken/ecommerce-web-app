import { NextRequest, NextResponse } from "next/server";
import { adminAuth, requireAdmin } from "../../../../../lib/firebaseAdmin";

// PATCH /api/admin/users/:uid  body: { admin?: boolean, disabled?: boolean }
export async function PATCH(req: NextRequest, { params }: { params: { uid: string } }) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (admin.uid === params.uid) {
    return NextResponse.json({ error: "You cannot change your own admin status" }, { status: 400 });
  }

  try {
    const body = await req.json();

    if (typeof body.admin === "boolean") {
      const user = await adminAuth.getUser(params.uid);
      await adminAuth.setCustomUserClaims(params.uid, {
        ...user.customClaims,
        admin: body.admin,
      });
    }

    if (typeof body.disabled === "boolean") {
      await adminAuth.updateUser(params.uid, { disabled: body.disabled });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/admin/users/[uid] error", err);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
