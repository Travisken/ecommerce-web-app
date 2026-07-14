"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { Product } from "../types/ProductType";
import { useAuth } from "./AuthContext";

type WishlistContextType = {
  wishlist: Product[];
  hydrated: boolean;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (product: Product) => void;
  removeFromWishlist: (productId: number) => void;
  clearWishlist: () => void;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const GUEST_WISHLIST_KEY = "guestWishlist";
const DEBOUNCE_MS = 800;

function mergeWishlists(a: Product[], b: Product[]): Product[] {
  const merged = [...a];
  for (const item of b) {
    if (!merged.find((m) => m.id === item.id)) merged.push(item);
  }
  return merged;
}

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasMergedRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    const load = async () => {
      if (!user) {
        try {
          const stored = localStorage.getItem(GUEST_WISHLIST_KEY);
          setWishlist(stored ? JSON.parse(stored) : []);
        } catch {
          setWishlist([]);
        }
        setHydrated(true);
        return;
      }

      try {
        const idToken = await user.getIdToken();
        const res = await fetch("/api/wishlist", { headers: { Authorization: `Bearer ${idToken}` } });
        const data = await res.json();
        const serverItems: Product[] = data.items ?? [];

        let guestItems: Product[] = [];
        try {
          const stored = localStorage.getItem(GUEST_WISHLIST_KEY);
          guestItems = stored ? JSON.parse(stored) : [];
        } catch {
          guestItems = [];
        }

        const merged = !hasMergedRef.current && guestItems.length
          ? mergeWishlists(serverItems, guestItems)
          : serverItems;

        hasMergedRef.current = true;
        setWishlist(merged);
        localStorage.removeItem(GUEST_WISHLIST_KEY);

        if (guestItems.length) {
          const idToken2 = await user.getIdToken();
          await fetch("/api/wishlist", {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken2}` },
            body: JSON.stringify({ items: merged }),
          });
        }
      } catch (e) {
        console.error("Failed to load wishlist", e);
        setWishlist([]);
      } finally {
        setHydrated(true);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  useEffect(() => {
    if (!hydrated) return;

    if (!user) {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlist));
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const idToken = await user.getIdToken();
        await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ items: wishlist }),
        });
      } catch (e) {
        console.error("Failed to sync wishlist", e);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [wishlist, hydrated, user]);

  const isWishlisted = (productId: number) => wishlist.some((p) => p.id === productId);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.some((p) => p.id === product.id)
        ? prev.filter((p) => p.id !== product.id)
        : [...prev, product]
    );
  };

  const removeFromWishlist = (productId: number) => {
    setWishlist((prev) => prev.filter((p) => p.id !== productId));
  };

  const clearWishlist = () => setWishlist([]);

  return (
    <WishlistContext.Provider
      value={{ wishlist, hydrated, isWishlisted, toggleWishlist, removeFromWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
};
