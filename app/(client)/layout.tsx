import CartButton from "@/components/CartButton";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ToastProvider from "@/components/ToastProvider";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";


const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Maison — Premium Essentials",
  description: "A modern, premium shopping experience.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
     <CartProvider>
      <WishlistProvider>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartButton />
        <ToastProvider />
       </WishlistProvider>
     </CartProvider>
    </>
    
  );
}
