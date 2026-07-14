"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { CartItem, Product } from "../types/ProductType";
import { useAuth } from "./AuthContext";

type CartContextType = {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  hydrated: boolean;
  syncing: boolean;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateCartItemAttributes: (productId: number, attributes: Partial<Product>) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = "guestCartItems";
const DEBOUNCE_MS = 800;

function sameLine(a: Product, b: Product) {
  return a.id === b.id && a.selectedColor === b.selectedColor && a.selectedSize === b.selectedSize;
}

function mergeCarts(a: CartItem[], b: CartItem[]): CartItem[] {
  const merged = [...a];
  for (const item of b) {
    const existing = merged.find((m) => sameLine(m.product, item.product));
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      merged.push(item);
    }
  }
  return merged;
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasMergedRef = useRef(false);

  // Initial load: guests read from localStorage; signed-in users fetch from Firestore
  // (merging in any items added while they were still a guest on this device).
  useEffect(() => {
    if (authLoading) return;

    const load = async () => {
      if (!user) {
        try {
          const stored = localStorage.getItem(GUEST_CART_KEY);
          setCartItems(stored ? JSON.parse(stored) : []);
        } catch {
          setCartItems([]);
        }
        setHydrated(true);
        return;
      }

      setSyncing(true);
      try {
        const idToken = await user.getIdToken();
        const res = await fetch("/api/cart", { headers: { Authorization: `Bearer ${idToken}` } });
        const data = await res.json();
        const serverItems: CartItem[] = data.items ?? [];

        let guestItems: CartItem[] = [];
        try {
          const stored = localStorage.getItem(GUEST_CART_KEY);
          guestItems = stored ? JSON.parse(stored) : [];
        } catch {
          guestItems = [];
        }

        const merged = !hasMergedRef.current && guestItems.length
          ? mergeCarts(serverItems, guestItems)
          : serverItems;

        hasMergedRef.current = true;
        setCartItems(merged);
        localStorage.removeItem(GUEST_CART_KEY);

        if (guestItems.length) {
          const idToken2 = await user.getIdToken();
          await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken2}` },
            body: JSON.stringify({ items: merged }),
          });
        }
      } catch (e) {
        console.error("Failed to load cart", e);
        setCartItems([]);
      } finally {
        setSyncing(false);
        setHydrated(true);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  // Persist on every change: localStorage always (fast, offline-safe);
  // Firestore debounced for signed-in users so rapid clicks don't spam writes.
  useEffect(() => {
    if (!hydrated) return;

    if (!user) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartItems));
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const idToken = await user.getIdToken();
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ items: cartItems }),
        });
      } catch (e) {
        console.error("Failed to sync cart", e);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [cartItems, hydrated, user]);

  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => sameLine(item.product, product));
      if (existing) {
        return prev.map((item) =>
          sameLine(item.product, product) ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) return removeFromCart(productId);
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const updateCartItemAttributes = (productId: number, attributes: Partial<Product>) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, product: { ...item.product, ...attributes } }
          : item
      )
    );
  };

  const clearCart = () => setCartItems([]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + Number(item.product.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalPrice,
        hydrated,
        syncing,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateCartItemAttributes,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
};
