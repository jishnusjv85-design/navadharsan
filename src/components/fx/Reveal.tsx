import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Stagger direct children marked with [data-reveal-item] instead of the wrapper */
  stagger?: number;
}

/** Fades and lifts content into view with a soft blur-to-sharp settle. */
export function Reveal({ children, className = '', delay = 0, y = 48, stagger }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const items = stagger ? el.querySelectorAll('[data-reveal-item]') : [el];
      gsap.from(items, {
        y,
        autoAlpha: 0,
        filter: 'blur(8px)',
        duration: 1.3,
        delay,
        stagger: stagger ?? 0,
        ease: 'expo.out',
        clearProps: 'filter',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
