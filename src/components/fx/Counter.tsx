import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion';

interface CounterProps {
  to: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  /** Start counting from this value instead of zero (e.g. years) */
  from?: number;
}

export function Counter({ to, suffix = '', prefix = '', className = '', from = 0 }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const state = { v: from };
      gsap.to(state, {
        v: to,
        duration: 2.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(state.v)}${suffix}`;
        },
      });
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {to}
      {suffix}
    </span>
  );
}
