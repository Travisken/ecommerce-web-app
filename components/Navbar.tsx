"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Search, ShoppingBag, User, X, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const { user, logOut } = useAuth();
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();
  const searchRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-sand/95 backdrop-blur shadow-sm" : "bg-sand"
      } border-b border-line`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between gap-6">
        <Link href="/" className="font-display text-2xl tracking-wide text-ink shrink-0">
          MAISON
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink/80">
          <Link href="/products" className="hover:text-plum transition-colors">Shop</Link>
          <Link href="/products?category=new" className="hover:text-plum transition-colors">New In</Link>
          <Link href="/products?category=sale" className="hover:text-plum transition-colors">Sale</Link>
        </nav>

        <form
          onSubmit={handleSearch}
          ref={searchRef}
          className="hidden md:flex items-center flex-1 max-w-sm border border-line rounded-full h-11 px-2 bg-white"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="flex-1 bg-transparent px-3 outline-none text-sm"
          />
          <button type="submit" aria-label="Search" className="p-2 rounded-full hover:bg-sand transition-colors">
            <Search size={18} />
          </button>
        </form>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="hidden md:flex items-center gap-3 text-sm">
              <span className="text-ink/70">Hi, {user.displayName?.split(" ")[0] || "there"}</span>
              <button onClick={logOut} className="text-plum font-medium hover:underline">
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/login" className="hidden md:flex items-center gap-2 text-sm font-medium hover:text-plum">
              <User size={18} /> Sign in
            </Link>
          )}

          <Link href="/wishlist" className="relative p-2" aria-label="Wishlist">
            <Heart size={22} />
            <AnimatePresence>
              {wishlist.length > 0 && (
                <motion.span
                  key={wishlist.length}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 bg-gold text-ink text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {wishlist.length}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <Link href="/cart" className="relative p-2">
            <ShoppingBag size={22} />
            <AnimatePresence>
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1 bg-plum text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button className="md:hidden p-2" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-line bg-sand"
          >
            <div className="flex flex-col gap-4 p-4 text-sm font-medium">
              <Link href="/products" onClick={() => setMenuOpen(false)}>Shop</Link>
              <Link href="/products?category=new" onClick={() => setMenuOpen(false)}>New In</Link>
              <Link href="/products?category=sale" onClick={() => setMenuOpen(false)}>Sale</Link>
              <Link href="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
              {user ? (
                <button onClick={logOut} className="text-left text-plum">Sign out</button>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
