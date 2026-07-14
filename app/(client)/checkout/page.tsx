"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { CheckCircle } from "lucide-react";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";
import PaymentMethodSelector from "../../../components/PaymentMethodSelector";
import type { Address, PaymentProvider } from "../../../types/ProductType";

type AddressForm = Address;

function CheckoutForm() {
  const { cartItems, totalPrice, clearCart, hydrated } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [provider, setProvider] = useState<PaymentProvider | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [paid, setPaid] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AddressForm>();

  const shippingFee = totalPrice > 150 ? 0 : 12;
  const total = totalPrice + shippingFee;

  // If redirected back from a payment provider, verify the transaction.
  useEffect(() => {
    const providerParam = searchParams.get("provider") as PaymentProvider | null;
    const orderId = searchParams.get("orderId");
    const reference = searchParams.get("reference") || searchParams.get("trxref");
    const transactionId = searchParams.get("transaction_id");

    if (!providerParam || !orderId) return;

    const verify = async () => {
      setVerifying(true);
      try {
        const url =
          providerParam === "paystack"
            ? `/api/payment/paystack/verify?reference=${reference}&orderId=${orderId}`
            : `/api/payment/flutterwave/verify?transaction_id=${transactionId}&orderId=${orderId}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setPaid(true);
          clearCart();
        } else {
          toast.error("Payment could not be verified. Please try again.");
        }
      } catch {
        toast.error("Something went wrong verifying your payment.");
      } finally {
        setVerifying(false);
      }
    };
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  if (!hydrated) return null;

  if (paid) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <CheckCircle className="mx-auto text-green-600" size={64} />
        <h1 className="font-display text-3xl mt-4">Payment successful</h1>
        <p className="text-ink/60 mt-2">
          Thank you for your order. A confirmation has been sent to your email.
        </p>
        <button
          onClick={() => router.push("/")}
          className="mt-8 bg-ink text-white px-8 py-3 rounded-full font-medium"
        >
          Return home
        </button>
      </div>
    );
  }

  if (verifying) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center">Verifying your payment…</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <p className="mb-6">Please sign in to check out.</p>
        <button
          onClick={() => router.push("/login?redirect=/checkout")}
          className="bg-ink text-white px-8 py-3 rounded-full font-medium"
        >
          Sign in
        </button>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center">Your cart is empty.</div>;
  }

  const onSubmit = async (address: AddressForm) => {
    if (!provider) return toast.warn("Please select a payment method.");
    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();

      // 1. Create a pending order in Firestore.
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({
          items: cartItems,
          total,
          currency: "NGN",
          paymentProvider: provider,
          paymentReference: "",
          shippingAddress: address,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Failed to create order");
      const orderId = orderData.orderId;

      // 2. Initiate payment with the chosen provider.
      if (provider === "paystack") {
        const res = await fetch("/api/payment/paystack/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email, amount: total, orderId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to start Paystack payment");
        window.location.href = data.authorizationUrl;
      } else {
        const res = await fetch("/api/payment/flutterwave/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            name: user.displayName || address.fullName,
            amount: total,
            orderId,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to start Flutterwave payment");
        window.location.href = data.paymentLink;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 md:px-8 py-12 grid md:grid-cols-[1fr_360px] gap-10">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div>
          <h1 className="font-display text-3xl mb-6">Checkout</h1>
          <h2 className="font-semibold mb-3">Shipping Address</h2>
          <div className="grid grid-cols-2 gap-4">
            <input
              {...register("fullName", { required: true })}
              placeholder="Full name"
              className="col-span-2 border border-line rounded-lg px-4 py-3 focus-ring"
            />
            {errors.fullName && <p className="text-red-500 text-xs col-span-2">Full name is required</p>}

            <input
              {...register("phone", { required: true })}
              placeholder="Phone number"
              className="col-span-2 border border-line rounded-lg px-4 py-3 focus-ring"
            />

            <input
              {...register("line1", { required: true })}
              placeholder="Street address"
              className="col-span-2 border border-line rounded-lg px-4 py-3 focus-ring"
            />

            <input
              {...register("city", { required: true })}
              placeholder="City"
              className="border border-line rounded-lg px-4 py-3 focus-ring"
            />
            <input
              {...register("state", { required: true })}
              placeholder="State"
              className="border border-line rounded-lg px-4 py-3 focus-ring"
            />
            <input
              {...register("country", { required: true })}
              placeholder="Country"
              defaultValue="Nigeria"
              className="col-span-2 border border-line rounded-lg px-4 py-3 focus-ring"
            />
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-3">Payment Method</h2>
          <PaymentMethodSelector selected={provider} onSelect={setProvider} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink text-white py-4 rounded-full font-semibold hover:bg-plum transition-colors disabled:opacity-50"
        >
          {submitting ? "Redirecting to payment…" : `Pay $${total.toFixed(2)}`}
        </button>
      </form>

      <aside className="bg-white border border-line rounded-xl2 p-6 h-fit">
        <h2 className="font-display text-xl mb-4">Order Summary</h2>
        <ul className="space-y-3 mb-4">
          {cartItems.map(({ product, quantity }) => (
            <li key={product.id} className="flex justify-between text-sm">
              <span>{product.name} × {quantity}</span>
              <span>${(product.price * quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between text-sm text-ink/60 mb-2 border-t border-line pt-4">
          <span>Shipping</span>
          <span>{shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}</span>
        </div>
        <div className="flex justify-between font-semibold text-lg">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </aside>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutForm />
    </Suspense>
  );
}
