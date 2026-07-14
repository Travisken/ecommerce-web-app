import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-ink text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <h3 className="font-display text-2xl mb-3">MAISON</h3>
          <p className="text-white/60 text-sm max-w-xs">
            Considered essentials, made to last. Designed with restraint, built for everyday premium.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3 text-white/80">Shop</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link href="/products">All Products</Link></li>
            <li><Link href="/products?category=new">New In</Link></li>
            <li><Link href="/products?category=sale">Sale</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3 text-white/80">Support</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li>Shipping &amp; Returns</li>
            <li>Contact Us</li>
            <li>FAQ</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 text-center text-xs text-white/40 py-6">
        © {new Date().getFullYear()} Maison. All rights reserved.
      </div>
    </footer>
  );
}
