"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { Product, ProductImageVariants } from "../types/ProductType";
import { useCart } from "../context/CartContext";

function getImage(images: ProductImageVariants, color?: string): string {
  if (color && images[color]?.[0]) return images[color][0];
  for (const c of Object.keys(images)) {
    if (images[c]?.[0]) return images[c][0];
  }
  return "/placeholder.jpeg";
}

export default function CartCard({ product }: { product: Product }) {
  const { cartItems, removeFromCart, updateQuantity } = useCart();
  const item = cartItems.find((i) => i.product.id === product.id);
  const quantity = item?.quantity ?? 0;

  const image = getImage(product.itemImages[0] ?? {}, product.selectedColor);

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0 }}
      className="flex gap-4 border-b border-line py-4"
    >
      <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-sand shrink-0">
        <Image src={image} alt={product.name} fill className="object-cover" />
      </div>

      <div className="flex-1 flex flex-col gap-2">
        <div className="flex justify-between">
          <h3 className="font-medium">{product.name}</h3>
          <button
            onClick={() => removeFromCart(product.id)}
            aria-label={`Remove ${product.name}`}
            className="text-ink/40 hover:text-red-500 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
        <p className="text-sm text-ink/50">
          {product.selectedColor || "Default"} · {product.selectedSize || "One size"}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 border border-line rounded-full px-2 py-1">
            <button
              onClick={() => (quantity > 1 ? updateQuantity(product.id, quantity - 1) : removeFromCart(product.id))}
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span className="text-sm w-4 text-center">{quantity}</span>
            <button onClick={() => updateQuantity(product.id, quantity + 1)} aria-label="Increase quantity">
              <Plus size={14} />
            </button>
          </div>
          <p className="font-semibold text-plum">${(product.price * quantity).toFixed(2)}</p>
        </div>
      </div>
    </motion.div>
  );
}
