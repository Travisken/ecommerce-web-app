"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import StarRating from "./StarRating";

const testimonials = [
  {
    name: "Amara O.",
    role: "Verified customer",
    quote:
      "The quality is genuinely a level above what I expected at this price point. The wrap coat gets compliments every single time.",
    rating: 5,
  },
  {
    name: "Daniel K.",
    role: "Verified customer",
    quote:
      "Fast shipping, easy returns, and the sizing guide was spot on. This is now my go-to for anything I actually want to keep.",
    rating: 5,
  },
  {
    name: "Priya S.",
    role: "Verified customer",
    quote:
      "Customer support helped me swap a size within minutes. Rare to get that kind of service from an online store these days.",
    rating: 4,
  },
];

export default function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const testimonial = testimonials[index];

  const next = () => setIndex((i) => (i + 1) % testimonials.length);
  const prev = () => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="max-w-4xl mx-auto px-4 md:px-8 py-20 text-center">
      <span className="uppercase tracking-[0.2em] text-xs font-semibold text-plum">
        What people say
      </span>
      <h2 className="font-display text-3xl mt-2 mb-10 text-ink">Loved by our customers</h2>

      <div className="relative">
        <Quote className="mx-auto text-plum/20 mb-4" size={40} />
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <p className="font-display text-xl md:text-2xl text-ink leading-relaxed max-w-2xl mx-auto">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
            <div className="flex flex-col items-center gap-2 mt-6">
              <StarRating rating={testimonial.rating} />
              <p className="font-semibold">{testimonial.name}</p>
              <p className="text-sm text-ink/50">{testimonial.role}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={prev}
            aria-label="Previous testimonial"
            className="p-3 rounded-full border border-line hover:bg-sand transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-plum" : "w-1.5 bg-line"
                }`}
              />
            ))}
          </div>
          <button
            onClick={next}
            aria-label="Next testimonial"
            className="p-3 rounded-full border border-line hover:bg-sand transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
