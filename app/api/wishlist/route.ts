import { NextRequest, NextResponse } from "next/server";
import { adminDb, verifyIdToken } from "../../../lib/firebaseAdmin";
import type { Product } from "../../../types/ProductType";

// GET /api/wishlist -> the signed-in user's saved wishlist
export async function GET(req: NextRequest) {
  const decoded = await verifyIdToken(req.headers.get("authorization"));
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doc = await adminDb.collection("wishlists").doc(decoded.uid).get();
  const items: Product[] = doc.exists ? doc.data()?.items ?? [] : [];
  return NextResponse.json({ items });
}

// PUT /api/wishlist -> overwrite the signed-in user's wishlist
export async function PUT(req: NextRequest) {
  const decoded = await verifyIdToken(req.headers.get("authorization"));
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { items } = (await req.json()) as { items: Product[] };
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "items must be an array" }, { status: 400 });
    }

    await adminDb.collection("wishlists").doc(decoded.uid).set({
      items,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PUT /api/wishlist error", err);
    return NextResponse.json({ error: "Failed to save wishlist" }, { status: 500 });
  }
}
