"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../../../context/AuthContext";
import ProductForm from "../../../../components/admin/ProductForm";
import type { Product } from "../../../../types/ProductType";

export default function EditProductPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const idToken = await user.getIdToken();
        const res = await fetch(`/api/admin/products/${params.id}`, {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        const data = await res.json();
        setProduct(data.product ?? null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, params.id]);

  return (
    <div>
      <h1 className="font-display text-3xl mb-8">Edit product</h1>
      {loading ? (
        <p className="text-ink/50">Loading…</p>
      ) : !product ? (
        <p className="text-ink/50">Product not found.</p>
      ) : (
        <ProductForm initial={product} productId={params.id} />
      )}
    </div>
  );
}
