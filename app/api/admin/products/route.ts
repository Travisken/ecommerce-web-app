import { NextRequest, NextResponse } from "next/server";
import { adminDb, requireAdmin } from "../../../../lib/firebaseAdmin";
import type { Product } from "../../../../types/ProductType";

// GET /api/admin/products -> full product list for the admin table (includes stock, etc.)
export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const snap = await adminDb.collection("products").orderBy("name").get();
    const products = snap.docs.map((doc) => ({ ...(doc.data() as Product), docId: doc.id }));
    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/admin/products error", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

// POST /api/admin/products -> create a product
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req.headers.get("authorization"));
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = (await req.json()) as Product;
    if (!body.name || body.price == null) {
      return NextResponse.json({ error: "name and price are required" }, { status: 400 });
    }

    const id = body.id ?? Date.now();
    const product: Product = {
      ...body,
      id,
      discount: body.discount ?? 0,
      sales: body.sales ?? 0,
      rating: body.rating ?? 0,
      review: body.review ?? [],
      itemImages: body.itemImages?.length ? body.itemImages : [{ default: ["/placeholder.jpeg"] }],
      sizes: body.sizes?.length ? body.sizes : ["One Size"],
    };

    await adminDb.collection("products").doc(String(id)).set(product);
    return NextResponse.json({ success: true, id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
