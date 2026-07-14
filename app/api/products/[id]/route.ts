import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "../../../../lib/firebaseAdmin";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const doc = await adminDb.collection("products").doc(params.id).get();
    if (!doc.exists) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: doc.data() });
  } catch (err) {
    console.error("GET /api/products/[id] error", err);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}
