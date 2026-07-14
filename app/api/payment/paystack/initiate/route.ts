import { NextRequest, NextResponse } from "next/server";

// POST /api/payment/paystack/initiate
// body: { email, amountInKobo, orderId }
export async function POST(req: NextRequest) {
  try {
    const { email, amount, orderId } = await req.json();
    if (!email || !amount || !orderId) {
      return NextResponse.json({ error: "email, amount, orderId are required" }, { status: 400 });
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "Paystack is not configured" }, { status: 500 });
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100), // Paystack expects kobo
        currency: "NGN",
        reference: `order_${orderId}_${Date.now()}`,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?provider=paystack&orderId=${orderId}`,
        metadata: { orderId },
      }),
    });

    const data = await res.json();
    if (!data.status) {
      return NextResponse.json({ error: data.message || "Failed to initiate payment" }, { status: 400 });
    }

    return NextResponse.json({
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (err) {
    console.error("Paystack initiate error", err);
    return NextResponse.json({ error: "Failed to initiate Paystack payment" }, { status: 500 });
  }
}
