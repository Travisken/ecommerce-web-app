import { NextRequest, NextResponse } from "next/server";
import { adminDb, requireAdmin } from "../../../../../lib/firebaseAdmin";
import type { Product } from "../../../../../types/ProductType";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const doc = await adminDb.collection("products").doc(params.id).get();
  if (!doc.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: doc.data() });
}

// PUT /api/admin/products/:id -> update a product
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = (await req.json()) as Partial<Product>;
    await adminDb.collection("products").doc(params.id).set(body, { merge: true });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PUT /api/admin/products/[id] error", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

// DELETE /api/admin/products/:id
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    await adminDb.collection("products").doc(params.id).delete();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/admin/products/[id] error", err);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
