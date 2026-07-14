import { NextRequest, NextResponse } from "next/server";

// POST /api/payment/flutterwave/initiate
// body: { email, name, amount, orderId }
export async function POST(req: NextRequest) {
  try {
    const { email, name, amount, orderId } = await req.json();
    if (!email || !amount || !orderId) {
      return NextResponse.json({ error: "email, amount, orderId are required" }, { status: 400 });
    }

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "Flutterwave is not configured" }, { status: 500 });
    }

    const tx_ref = `order_${orderId}_${Date.now()}`;

    const res = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref,
        amount,
        currency: "NGN",
        redirect_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?provider=flutterwave&orderId=${orderId}`,
        customer: { email, name },
        customizations: {
          title: "Premium Store Checkout",
          description: `Payment for order ${orderId}`,
        },
      }),
    });

    const data = await res.json();
    if (data.status !== "success") {
      return NextResponse.json({ error: data.message || "Failed to initiate payment" }, { status: 400 });
    }

    return NextResponse.json({ paymentLink: data.data.link, txRef: tx_ref });
  } catch (err) {
    console.error("Flutterwave initiate error", err);
    return NextResponse.json({ error: "Failed to initiate Flutterwave payment" }, { status: 500 });
  }
}
