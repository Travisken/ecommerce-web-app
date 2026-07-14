"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";
import type { Product } from "../../../types/ProductType";

type AdminProduct = Product & { docId: string };

export default function AdminProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch("/api/admin/products", { headers: { Authorization: `Bearer ${idToken}` } });
      const data = await res.json();
      setProducts(data.products ?? []);
    } catch (e) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDelete = async (docId: string, name: string) => {
    if (!user) return;
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;

    setDeletingId(docId);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`/api/admin/products/${docId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p.docId !== docId));
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete product");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl">Products</h1>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 bg-ink text-white px-5 py-2.5 rounded-full text-sm font-medium"
        >
          <Plus size={16} /> Add product
        </Link>
      </div>

      <div className="bg-white border border-line rounded-xl2 overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-ink/50">Loading products…</p>
        ) : products.length === 0 ? (
          <p className="p-8 text-center text-ink/50">No products yet. Add your first one.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-sand text-left text-ink/50">
              <tr>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const image =
                  Object.values(product.itemImages?.[0] ?? {})[0]?.[0] ?? "/placeholder.jpeg";
                return (
                  <tr key={product.docId} className="border-t border-line">
                    <td className="p-4 flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-sand shrink-0">
                        <Image src={image} alt={product.name} fill className="object-cover" />
                      </div>
                      <span className="font-medium">{product.name}</span>
                    </td>
                    <td className="p-4 text-ink/60 capitalize">{product.category}</td>
                    <td className="p-4">${product.price?.toFixed(2)}</td>
                    <td className="p-4">{product.stock ?? "—"}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/${product.docId}`}
                          className="p-2 rounded-lg hover:bg-sand"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.docId, product.name)}
                          disabled={deletingId === product.docId}
                          className="p-2 rounded-lg hover:bg-red-50 text-red-500 disabled:opacity-40"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
