import Link from "next/link";
import Image from "next/image";

const categories = [
  { name: "Outerwear", slug: "outerwear", image: "/placeholder.jpeg" },
  { name: "Dresses", slug: "dresses", image: "/placeholder.jpeg" },
  { name: "Accessories", slug: "accessories", image: "/placeholder.jpeg" },
  { name: "Knitwear", slug: "knitwear", image: "/placeholder.jpeg" },
];

export default function CategoriesSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-20">
      <span className="uppercase tracking-[0.2em] text-xs font-semibold text-plum">
        Shop by category
      </span>
      <h2 className="font-display text-3xl mt-2 mb-8 text-ink">Find your fit</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/products?category=${cat.slug}`}
            className="group relative aspect-[3/4] rounded-xl2 overflow-hidden bg-sand block"
          >
            <Image
              src={cat.image}
              alt={cat.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 text-white font-display text-lg">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
