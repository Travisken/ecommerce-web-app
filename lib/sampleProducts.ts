import type { Product } from "../types/ProductType";

// Fallback / seed data. In production, /api/products reads from Firestore —
// use this file with a seed script to populate your database.
const sampleProducts: Product[] = [
  {
    id: 1,
    name: "Cashmere Wrap Coat",
    description: "A relaxed, oversized coat in soft Italian cashmere blend.",
    price: 289,
    discount: 15,
    sales: 128,
    rating: 5,
    category: "outerwear",
    sizes: ["XS", "S", "M", "L"],
    itemImages: [
      {
        camel: ["/placeholder.jpeg"],
        black: ["/placeholder.jpeg"],
      },
    ],
    review: [],
    stock: 24,
  },
  {
    id: 2,
    name: "Silk Slip Dress",
    description: "Bias-cut silk dress with a fluid, second-skin drape.",
    price: 165,
    discount: 0,
    sales: 342,
    rating: 4,
    category: "dresses",
    sizes: ["XS", "S", "M", "L", "XL"],
    itemImages: [
      {
        ivory: ["/placeholder.jpeg"],
        black: ["/placeholder.jpeg"],
      },
    ],
    review: [],
    stock: 40,
  },
  {
    id: 3,
    name: "Structured Leather Tote",
    description: "Full-grain leather tote with brushed brass hardware.",
    price: 340,
    discount: 10,
    sales: 89,
    rating: 5,
    category: "accessories",
    sizes: ["One Size"],
    itemImages: [
      {
        tan: ["/placeholder.jpeg"],
        black: ["/placeholder.jpeg"],
      },
    ],
    review: [],
    stock: 15,
  },
  {
    id: 4,
    name: "Merino Ribbed Knit",
    description: "Fine-gauge merino wool sweater with a ribbed silhouette.",
    price: 118,
    discount: 0,
    sales: 210,
    rating: 4,
    category: "knitwear",
    sizes: ["XS", "S", "M", "L"],
    itemImages: [
      {
        oat: ["/placeholder.jpeg"],
        forest: ["/placeholder.jpeg"],
      },
    ],
    review: [],
    stock: 60,
  },
];

export default sampleProducts;
