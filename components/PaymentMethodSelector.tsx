"use client";

import { motion } from "framer-motion";
import type { PaymentProvider } from "../types/ProductType";

interface Props {
  selected: PaymentProvider | null;
  onSelect: (provider: PaymentProvider) => void;
}

const providers: { id: PaymentProvider; label: string; blurb: string }[] = [
  { id: "paystack", label: "Paystack", blurb: "Cards, bank transfer, USSD" },
  { id: "flutterwave", label: "Flutterwave", blurb: "Cards, mobile money, bank" },
];

export default function PaymentMethodSelector({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {providers.map((p) => (
        <motion.button
          key={p.id}
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelect(p.id)}
          className={`text-left border-2 rounded-xl2 p-5 transition-colors ${
            selected === p.id ? "border-ink bg-ink text-white" : "border-line bg-white"
          }`}
        >
          <p className="font-semibold">{p.label}</p>
          <p className={`text-xs mt-1 ${selected === p.id ? "text-white/70" : "text-ink/50"}`}>
            {p.blurb}
          </p>
        </motion.button>
      ))}
    </div>
  );
}
