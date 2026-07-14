import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "../../../lib/firebaseAdmin";
import type { Product } from "../../../types/ProductType";

// GET /api/products?category=shoes  -> list products (optionally filtered)
// Public, read-only. For creating/editing/deleting, use /api/admin/products (admin-only).
export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    let query = adminDb.collection("products") as FirebaseFirestore.Query;
    if (category) query = query.where("category", "==", category);

    const snap = await query.get();
    const products: Product[] = snap.docs.map((doc) => ({
      ...(doc.data() as Product),
      id: Number(doc.id) || (doc.data().id as number),
    }));

    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/products error", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST/PUT/DELETE for products require admin auth — see /api/admin/products.
