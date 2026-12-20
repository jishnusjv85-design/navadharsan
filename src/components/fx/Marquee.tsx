import { useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/motion';

interface MarqueeProps {
  children: ReactNode;
  /** Seconds for one full loop */
  duration?: number;
  reverse?: boolean;
  className?: string;
}

/**
 * Endless ticker that speeds up with scroll velocity and flips direction
 * with the scroll — the "the page is alive" detail.
 */
export function Marquee({ children, duration = 30, reverse = false, className = '' }: MarqueeProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = root.current?.querySelector('[data-track]');
      if (!track || prefersReducedMotion()) return;
      const loop = gsap.fromTo(
        track,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, duration, ease: 'none', repeat: -1 },
      );
      let dir = 1;
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) < 5) return;
          dir = v > 0 ? 1 : -1;
          const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 400);
          gsap.to(loop, {
            timeScale: dir * boost,
            duration: 0.2,
            overwrite: true,
            onComplete: () => {
              gsap.to(loop, { timeScale: dir, duration: 1.2, ease: 'power2.out' });
            },
          });
        },
      });
      return () => st.kill();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div data-track className="inline-flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
