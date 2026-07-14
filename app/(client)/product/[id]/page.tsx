"use client";

import { useState } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import sampleProducts from "../../../../lib/sampleProducts";
import StarRating from "../../../../components/StarRating";
import ProductCard from "../../../../components/ProductCard";
import { useCart } from "../../../../context/CartContext";
import { useWishlist } from "../../../../context/WishlistContext";
import type { ProductImageVariants } from "../../../../types/ProductType";

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = sampleProducts.find((p) => p.id === Number(params.id));
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  if (!product) return notFound();

  const wishlisted = isWishlisted(product.id);
  const colors = Object.keys(product.itemImages[0] ?? {});
  const effectiveColor = selectedColor || colors[0];
  const mainImage =
    (product.itemImages[0] as ProductImageVariants)[effectiveColor]?.[0] ?? "/placeholder.jpeg";

  const related = sampleProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedColor) return toast.warn("Please select a color.");
    if (!selectedSize) return toast.warn("Please select a size.");
    addToCart({ ...product, selectedColor, selectedSize });
    toast.success("Added to cart");
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
    toast.success(wishlisted ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative aspect-square rounded-xl2 overflow-hidden bg-sand"
        >
          <Image src={mainImage} alt={product.name} fill className="object-cover" priority />
        </motion.div>

        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-display text-3xl md:text-4xl">{product.name}</h1>
            <p className="text-ink/60 mt-2">{product.description}</p>
            <div className="flex items-center gap-3 mt-3">
              <StarRating rating={product.rating} />
              <span className="text-sm text-ink/50">{product.sales} sold</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl text-plum">
              ${(product.price * (1 - product.discount / 100)).toFixed(2)}
            </span>
            {product.discount > 0 && (
              <span className="line-through text-ink/40">${product.price.toFixed(2)}</span>
            )}
          </div>

          <div>
            <h3 className="font-medium mb-2">Color</h3>
            <div className="flex gap-3">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`capitalize px-5 py-2 rounded-full border-2 transition-colors ${
                    effectiveColor === color ? "border-ink bg-ink text-white" : "border-line"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Size</h3>
            <div className="flex gap-3 flex-wrap">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-16 h-11 flex items-center justify-center rounded-lg border-2 font-medium transition-colors ${
                    selectedSize === size ? "border-ink bg-ink text-white" : "border-line"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-3 bg-ink text-white py-4 rounded-full font-semibold hover:bg-plum transition-colors"
            >
              <ShoppingBag size={20} />
              Add to cart
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleToggleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`shrink-0 w-14 h-14 rounded-full border-2 flex items-center justify-center transition-colors ${
                wishlisted ? "border-plum bg-plum/10" : "border-line"
              }`}
            >
              <Heart size={20} className={wishlisted ? "fill-plum text-plum" : "text-ink/60"} />
            </motion.button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-display text-2xl mb-6">You might also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
