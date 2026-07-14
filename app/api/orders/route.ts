import { NextRequest, NextResponse } from "next/server";
import { adminDb, verifyIdToken } from "../../../lib/firebaseAdmin";
import type { Order } from "../../../types/ProductType";

// POST /api/orders -> creates a pending order before payment is initiated
export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyIdToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as Omit<Order, "id" | "userId" | "createdAt" | "status">;
    if (!body.items?.length || !body.total || !body.paymentProvider) {
      return NextResponse.json({ error: "Missing order fields" }, { status: 400 });
    }

    const order: Omit<Order, "id"> = {
      ...body,
      userId: decoded.uid,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const docRef = await adminDb.collection("orders").add(order);
    return NextResponse.json({ orderId: docRef.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

// GET /api/orders -> list the signed-in user's orders
export async function GET(req: NextRequest) {
  try {
    const decoded = await verifyIdToken(req.headers.get("authorization"));
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const snap = await adminDb
      .collection("orders")
      .where("userId", "==", decoded.uid)
      .orderBy("createdAt", "desc")
      .get();

    const orders = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders error", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
