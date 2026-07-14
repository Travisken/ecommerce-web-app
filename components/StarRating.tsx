import { Star } from "lucide-react";

export default function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5 text-gold">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={15} fill={i < rating ? "currentColor" : "none"} stroke="currentColor" />
      ))}
    </div>
  );
}
