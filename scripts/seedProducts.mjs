// Run with: node scripts/seedProducts.mjs
// Requires FIREBASE_ADMIN_* env vars to be set (see .env.local.example).
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import "dotenv/config";

const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey,
  }),
});

const db = getFirestore();

const products = [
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
    itemImages: [{ camel: ["/placeholder.jpeg"], black: ["/placeholder.jpeg"] }],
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
    itemImages: [{ ivory: ["/placeholder.jpeg"], black: ["/placeholder.jpeg"] }],
    review: [],
    stock: 40,
  },
];

for (const product of products) {
  await db.collection("products").doc(String(product.id)).set(product);
  console.log(`Seeded product ${product.id}: ${product.name}`);
}

console.log("Done.");
process.exit(0);
