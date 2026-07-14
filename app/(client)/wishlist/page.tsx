"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, X } from "lucide-react";
import { toast } from "react-toastify";
import { useWishlist } from "../../../context/WishlistContext";
import { useCart } from "../../../context/CartContext";
import type { ProductImageVariants } from "../../../types/ProductType";

function getFirstImage(images: ProductImageVariants): string {
  for (const color of Object.keys(images)) {
    if (images[color]?.[0]) return images[color][0];
  }
  return "/placeholder.jpeg";
}

export default function WishlistPage() {
  const { wishlist, hydrated, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!hydrated) return null;

  if (wishlist.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <Heart className="mx-auto text-ink/20" size={56} />
        <h1 className="font-display text-3xl mt-4 mb-3">Your wishlist is empty</h1>
        <p className="text-ink/60 mb-8">Save pieces you love and they&apos;ll sync across all your devices.</p>
        <Link href="/products" className="bg-ink text-white px-8 py-3 rounded-full font-medium">
          Browse products
        </Link>
      </div>
    );
  }

  const handleMoveToCart = (product: (typeof wishlist)[number]) => {
    addToCart(product);
    removeFromWishlist(product.id);
    toast.success(`${product.name} moved to cart`);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-8 py-12">
      <h1 className="font-display text-3xl mb-2">Your Wishlist</h1>
      <p className="text-ink/50 mb-8">{wishlist.length} saved items</p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {wishlist.map((product) => {
            const image = getFirstImage(product.itemImages[0] ?? {});
            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group"
              >
                <div className="relative aspect-[4/5] rounded-xl2 overflow-hidden bg-white border border-line">
                  <Link href={`/product/${product.id}`}>
                    <Image
                      src={image}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-2 shadow hover:bg-red-50"
                  >
                    <X size={16} />
                  </button>
                  <button
                    onClick={() => handleMoveToCart(product)}
                    className="absolute bottom-3 inset-x-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 bg-ink text-white rounded-full py-2.5 flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <ShoppingBag size={15} />
                    Move to cart
                  </button>
                </div>
                <div className="mt-3">
                  <h3 className="font-medium text-ink">{product.name}</h3>
                  <p className="font-display text-plum">${product.price.toFixed(2)}</p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
