import { Star, StarHalf } from "lucide-react";

export default function StarRating({ rating, max = 5, size = 18 }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  for (let i = 1; i <= max; i++) {
    if (i <= fullStars) {
      stars.push(
        <Star
          key={i}
          size={size}
          className="text-amber-400 fill-amber-400"
        />
      );
    } else if (i === fullStars + 1 && hasHalfStar) {
      stars.push(
        <div key={i} className="relative">
          <Star size={size} className="text-surface-700" />
          <div className="absolute inset-0 overflow-hidden w-1/2">
            <Star size={size} className="text-amber-400 fill-amber-400" />
          </div>
        </div>
      );
    } else {
      stars.push(
        <Star
          key={i}
          size={size}
          className="text-surface-600/50"
          style={{ color: "var(--border-subtle)" }}
        />
      );
    }
  }

  return <div className="flex items-center gap-1">{stars}</div>;
}
