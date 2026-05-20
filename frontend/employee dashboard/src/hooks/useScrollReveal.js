/**
 * useScrollReveal — IntersectionObserver hook for scroll-triggered animations.
 *
 * Returns [ref, isVisible].
 * Attach `ref` to any element; `isVisible` becomes true once it enters the viewport.
 * Fires only once (unobserves after first intersection).
 */
import { useEffect, useRef, useState } from 'react';

export function useScrollReveal(threshold = 0.15) {
  const ref       = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el); // only trigger once
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
}
