"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import type { Product, ProductImageVariants } from "../types/ProductType";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import StarRating from "./StarRating";

function getFirstImage(images: ProductImageVariants): string {
  for (const color of Object.keys(images)) {
    if (images[color]?.[0]) return images[color][0];
  }
  return "/placeholder.jpeg";
}

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const image = getFirstImage(product.itemImages[0] ?? {});
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    toast.success(wishlisted ? `Removed from wishlist` : `Added to wishlist`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
    >
      <Link href={`/product/${product.id}`} className="group block">
        <div className="relative aspect-[4/5] rounded-xl2 overflow-hidden bg-white border border-line">
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
          {product.discount > 0 && (
            <span className="absolute top-3 left-3 bg-plum text-white text-xs font-semibold px-3 py-1 rounded-full">
              -{product.discount}%
            </span>
          )}
          <button
            onClick={handleToggleWishlist}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full p-2.5 shadow hover:scale-105 transition-transform"
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          >
            <Heart size={16} className={wishlisted ? "fill-plum text-plum" : "text-ink/60"} />
          </button>
          <button
            onClick={handleQuickAdd}
            className="absolute bottom-3 right-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 bg-ink text-white rounded-full p-3 shadow-lg"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag size={18} />
          </button>
        </div>
        <div className="mt-3 space-y-1">
          <h3 className="font-medium text-ink">{product.name}</h3>
          <div className="flex items-center justify-between">
            <StarRating rating={product.rating} />
            <span className="text-sm text-ink/50">{product.sales} sold</span>
          </div>
          <p className="font-display text-lg text-plum">${product.price.toFixed(2)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
