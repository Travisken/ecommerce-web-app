import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "../../../../../lib/firebaseAdmin";

// GET /api/payment/flutterwave/verify?transaction_id=xxx&orderId=xxx
export async function GET(req: NextRequest) {
  try {
    const transactionId = req.nextUrl.searchParams.get("transaction_id");
    const orderId = req.nextUrl.searchParams.get("orderId");
    if (!transactionId) {
      return NextResponse.json({ error: "transaction_id is required" }, { status: 400 });
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "Flutterwave is not configured" }, { status: 500 });
    }

    const res = await fetch(
      `https://api.flutterwave.com/v3/transactions/${transactionId}/verify`,
      { headers: { Authorization: `Bearer ${secretKey}` } }
    );
    const data = await res.json();

    const success = data.status === "success" && data.data.status === "successful";

    if (orderId) {
      await adminDb.collection("orders").doc(orderId).update({
        status: success ? "paid" : "failed",
        paymentReference: String(transactionId),
      });
    }

    return NextResponse.json({ success, raw: data.data });
  } catch (err) {
    console.error("Flutterwave verify error", err);
    return NextResponse.json({ error: "Failed to verify Flutterwave payment" }, { status: 500 });
  }
}
