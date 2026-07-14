"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "../../../components/ProductCard";
import sampleProducts from "../../../lib/sampleProducts";

function ProductsContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q")?.toLowerCase() ?? "";
  const category = searchParams.get("category");

  let products = sampleProducts;
  if (q) products = products.filter((p) => p.name.toLowerCase().includes(q));
  if (category && category !== "new" && category !== "sale") {
    products = products.filter((p) => p.category === category);
  }
  if (category === "sale") products = products.filter((p) => p.discount > 0);

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
      <h1 className="font-display text-3xl mb-2">
        {q ? `Results for "${q}"` : category ? category[0].toUpperCase() + category.slice(1) : "All Products"}
      </h1>
      <p className="text-ink/50 mb-8">{products.length} items</p>

      {products.length === 0 ? (
        <p className="text-ink/60">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsContent />
    </Suspense>
  );
}
