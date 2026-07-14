import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "../../../../../lib/firebaseAdmin";

// GET /api/payment/paystack/verify?reference=xxx&orderId=xxx
export async function GET(req: NextRequest) {
  try {
    const reference = req.nextUrl.searchParams.get("reference");
    const orderId = req.nextUrl.searchParams.get("orderId");
    if (!reference) {
      return NextResponse.json({ error: "reference is required" }, { status: 400 });
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "Paystack is not configured" }, { status: 500 });
    }

    const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${secretKey}` },
    });
    const data = await res.json();

    const success = data.status && data.data.status === "success";

    if (orderId) {
      await adminDb.collection("orders").doc(orderId).update({
        status: success ? "paid" : "failed",
        paymentReference: reference,
      });
    }

    return NextResponse.json({ success, raw: data.data });
  } catch (err) {
    console.error("Paystack verify error", err);
    return NextResponse.json({ error: "Failed to verify Paystack payment" }, { status: 500 });
  }
}
