"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import type { Product } from "../../types/ProductType";

interface Props {
  initial?: Product;
  productId?: string; // Firestore doc id, present when editing
}

const emptyForm = {
  name: "",
  description: "",
  price: 0,
  discount: 0,
  category: "",
  sizes: "One Size",
  colors: "default",
  imageUrl: "/placeholder.jpeg",
  stock: 0,
};

export default function ProductForm({ initial, productId }: Props) {
  const { user } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(() => {
    if (!initial) return emptyForm;
    const colorKeys = Object.keys(initial.itemImages[0] ?? {});
    const firstImage = colorKeys.length ? initial.itemImages[0][colorKeys[0]][0] : "/placeholder.jpeg";
    return {
      name: initial.name,
      description: initial.description,
      price: initial.price,
      discount: initial.discount,
      category: initial.category,
      sizes: initial.sizes.join(", "),
      colors: colorKeys.join(", ") || "default",
      imageUrl: firstImage,
      stock: initial.stock ?? 0,
    };
  });

  const update = (key: keyof typeof form, value: string | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.name.trim() || form.price <= 0) {
      return toast.warn("Name and a price above 0 are required.");
    }

    setSubmitting(true);
    try {
      const idToken = await user.getIdToken();

      const colors = form.colors.split(",").map((c) => c.trim()).filter(Boolean);
      const itemImages = [
        Object.fromEntries(colors.map((c) => [c, [form.imageUrl || "/placeholder.jpeg"]])),
      ];

      const payload: Partial<Product> = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        discount: Number(form.discount),
        category: form.category || "uncategorized",
        sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
        itemImages,
        stock: Number(form.stock),
        ...(initial ? {} : { sales: 0, rating: 0, review: [] }),
      };

      const url = productId ? `/api/admin/products/${productId}` : "/api/admin/products";
      const method = productId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      toast.success(productId ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <label className="block text-sm font-medium mb-1">Product name</label>
        <input
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          placeholder="Cashmere Wrap Coat"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          rows={3}
          className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Price ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => update("price", Number(e.target.value))}
            className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Discount (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={form.discount}
            onChange={(e) => update("discount", Number(e.target.value))}
            className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Stock</label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => update("stock", Number(e.target.value))}
            className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Category</label>
        <input
          value={form.category}
          onChange={(e) => update("category", e.target.value)}
          placeholder="outerwear, dresses, accessories…"
          className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Sizes (comma separated)</label>
          <input
            value={form.sizes}
            onChange={(e) => update("sizes", e.target.value)}
            placeholder="XS, S, M, L"
            className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Colors (comma separated)</label>
          <input
            value={form.colors}
            onChange={(e) => update("colors", e.target.value)}
            placeholder="black, camel"
            className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Image URL</label>
        <input
          value={form.imageUrl}
          onChange={(e) => update("imageUrl", e.target.value)}
          placeholder="https://... or /placeholder.jpeg"
          className="w-full border border-line rounded-lg px-4 py-3 focus-ring"
        />
        <p className="text-xs text-ink/40 mt-1">
          Same image is applied to every listed color for now — swap in Firebase Storage / Cloudinary uploads later for per-color photography.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-ink text-white px-8 py-3.5 rounded-full font-semibold hover:bg-plum transition-colors disabled:opacity-50"
      >
        {submitting ? "Saving…" : productId ? "Save changes" : "Create product"}
      </button>
    </form>
  );
}
