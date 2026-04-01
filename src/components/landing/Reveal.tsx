"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const AMOUNT = {
  sm: "translate-y-4 scale-[0.99]",
  md: "translate-y-8 scale-[0.985]",
  lg: "translate-y-12 scale-[0.98]",
} as const;

type AmountKey = keyof typeof AMOUNT;

/**
 * Scroll-triggered fade + slide + subtle scale. Respects `prefers-reduced-motion`.
 */
export function Reveal({
  children,
  className,
  delayMs = 0,
  amount = "md",
}: {
  children: React.ReactNode;
  className?: string;
  /** Stagger children by delaying the transition when the section enters view. */
  delayMs?: number;
  /** How far content starts offset before animating in. */
  amount?: AmountKey;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setVisible(true);
      },
      { threshold: 0.06, rootMargin: "0px 0px -8% 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={
        visible && delayMs > 0
          ? ({ transitionDelay: `${delayMs}ms` } as React.CSSProperties)
          : undefined
      }
      className={cn(
        "will-change-transform",
        "transition-[transform,opacity] duration-[880ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
        "motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none",
        visible
          ? "translate-y-0 scale-100 opacity-100"
          : cn("opacity-0", AMOUNT[amount]),
        className
      )}
    >
      {children}
    </div>
  );
}
