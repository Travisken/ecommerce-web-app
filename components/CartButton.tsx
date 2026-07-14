"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartButton() {
  const { totalItems } = useCart();

  return (
    <Link href="/cart">
      <motion.div
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-8 right-8 z-40 h-16 w-16 rounded-full bg-ink text-white flex items-center justify-center shadow-xl border-4 border-white"
        aria-label="View cart"
      >
        <ShoppingCart size={22} />
        <AnimatePresence>
          {totalItems > 0 && (
            <motion.span
              key={totalItems}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-1 -right-1 bg-gold text-ink text-[11px] font-bold rounded-full w-6 h-6 flex items-center justify-center"
            >
              {totalItems}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </Link>
  );
}
