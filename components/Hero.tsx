"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-sand">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-2 gap-10 items-center py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="order-2 md:order-1"
        >
          <span className="uppercase tracking-[0.2em] text-xs font-semibold text-plum">
            New Season
          </span>
          <h1 className="font-display text-4xl md:text-6xl leading-[1.05] mt-4 text-ink">
            Considered pieces, <br /> built to outlast the season.
          </h1>
          <p className="mt-6 text-ink/60 max-w-md">
            Premium materials, understated design. Shop the edit of essentials made
            to become part of your everyday.
          </p>
          <div className="mt-8 flex gap-4">
            <Link
              href="/products"
              className="bg-ink text-white px-8 py-3.5 rounded-full font-medium hover:bg-plum transition-colors"
            >
              Shop the edit
            </Link>
            <Link
              href="/products?category=new"
              className="border border-ink px-8 py-3.5 rounded-full font-medium hover:bg-white transition-colors"
            >
              New arrivals
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="order-1 md:order-2 relative aspect-[4/5] rounded-xl2 overflow-hidden bg-plum/10"
        >
          <Image
            src="/placeholder.jpeg"
            alt="Featured look"
            fill
            priority
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
