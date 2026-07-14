"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes 3–7 business days domestically. Express options are available at checkout, and orders over $150 ship free.",
  },
  {
    q: "What is your return policy?",
    a: "You have 30 days from delivery to return unworn items in original condition for a full refund. Return shipping labels are included.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "We support secure checkout through both Paystack and Flutterwave, covering cards, bank transfer, mobile money, and USSD.",
  },
  {
    q: "Can I change or cancel my order?",
    a: "Orders can be modified or cancelled within 1 hour of placing them. After that, reach out to support and we'll do our best to help.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="max-w-3xl mx-auto px-4 md:px-8 py-20">
      <span className="uppercase tracking-[0.2em] text-xs font-semibold text-plum">
        Support
      </span>
      <h2 className="font-display text-3xl mt-2 mb-8 text-ink">Frequently asked questions</h2>

      <div className="divide-y divide-line border-t border-b border-line">
        {faqs.map((faq, i) => {
          const open = openIndex === i;
          return (
            <div key={faq.q}>
              <button
                onClick={() => setOpenIndex(open ? null : i)}
                className="w-full flex items-center justify-between py-5 text-left"
                aria-expanded={open}
              >
                <span className="font-medium text-ink">{faq.q}</span>
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={18} className="text-ink/50" />
                </motion.span>
              </button>
              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-ink/60 pb-5 pr-8">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
