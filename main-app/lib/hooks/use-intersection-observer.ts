import { useEffect, useRef } from "react";

/**
 * Calls `onIntersect` when the sentinel element becomes visible.
 * Returns a ref to attach to the sentinel element.
 *
 * @param onIntersect — callback to fire when the sentinel is visible
 * @param enabled — whether to observe (set to false when loading or no more pages)
 */
export function useIntersectionObserver(
  onIntersect: () => void,
  enabled: boolean
) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onIntersect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onIntersect, enabled]);

  return sentinelRef;
}
