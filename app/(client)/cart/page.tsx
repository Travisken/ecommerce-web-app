"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import CartCard from "../../../components/CartCard";
import { useCart } from "../../../context/CartContext";
import { useAuth } from "../../../context/AuthContext";

export default function CartPage() {
  const { cartItems, totalPrice, hydrated } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  if (!hydrated) return null; // avoid flash before localStorage hydration

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Your cart is empty</h1>
        <p className="text-ink/60 mb-8">Looks like you haven&apos;t added anything yet.</p>
        <Link href="/products" className="bg-ink text-white px-8 py-3 rounded-full font-medium">
          Continue shopping
        </Link>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-8 py-12 grid md:grid-cols-[1fr_360px] gap-10">
      <div>
        <h1 className="font-display text-3xl mb-6">Your Cart</h1>
        <AnimatePresence>
          {cartItems.map(({ product }) => (
            <CartCard key={product.id} product={product} />
          ))}
        </AnimatePresence>
      </div>

      <aside className="bg-white border border-line rounded-xl2 p-6 h-fit sticky top-24">
        <h2 className="font-display text-xl mb-4">Order Summary</h2>
        <div className="flex justify-between text-sm text-ink/60 mb-2">
          <span>Subtotal</span>
          <span>${totalPrice.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-ink/60 mb-4">
          <span>Shipping</span>
          <span>{totalPrice > 150 ? "Free" : "$12.00"}</span>
        </div>
        <div className="flex justify-between font-semibold text-lg border-t border-line pt-4 mb-6">
          <span>Total</span>
          <span>${(totalPrice + (totalPrice > 150 ? 0 : 12)).toFixed(2)}</span>
        </div>
        <button
          onClick={handleCheckout}
          className="w-full bg-ink text-white py-3.5 rounded-full font-semibold hover:bg-plum transition-colors"
        >
          Proceed to Checkout
        </button>
      </aside>
    </section>
  );
}
