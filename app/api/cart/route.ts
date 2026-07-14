import { NextRequest, NextResponse } from "next/server";
import { adminDb, verifyIdToken } from "../../../lib/firebaseAdmin";
import type { CartItem } from "../../../types/ProductType";

// GET /api/cart -> the signed-in user's saved cart
export async function GET(req: NextRequest) {
  const decoded = await verifyIdToken(req.headers.get("authorization"));
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const doc = await adminDb.collection("carts").doc(decoded.uid).get();
  const items: CartItem[] = doc.exists ? doc.data()?.items ?? [] : [];
  return NextResponse.json({ items, updatedAt: doc.data()?.updatedAt ?? null });
}

// PUT /api/cart -> overwrite the signed-in user's cart (called on every local change, debounced client-side)
export async function PUT(req: NextRequest) {
  const decoded = await verifyIdToken(req.headers.get("authorization"));
  if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { items } = (await req.json()) as { items: CartItem[] };
    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "items must be an array" }, { status: 400 });
    }

    await adminDb.collection("carts").doc(decoded.uid).set({
      items,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PUT /api/cart error", err);
    return NextResponse.json({ error: "Failed to save cart" }, { status: 500 });
  }
}
