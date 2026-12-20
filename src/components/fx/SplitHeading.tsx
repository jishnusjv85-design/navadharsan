import { useRef, type ElementType } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../../lib/motion';

interface SplitHeadingProps {
  children: string;
  as?: ElementType;
  className?: string;
  /** 'chars' for hero-scale titles, 'words' for section headings */
  by?: 'chars' | 'words' | 'lines';
  delay?: number;
  /** Animate on scroll into view (default) or immediately once `play` is true */
  trigger?: 'scroll' | 'immediate';
  play?: boolean;
  stagger?: number;
}

/**
 * Masked line-by-line text reveal. Text stays real, selectable and
 * accessible; it is only split visually for the animation.
 */
export function SplitHeading({
  children,
  as: Tag = 'h2',
  className = '',
  by = 'words',
  delay = 0,
  trigger = 'scroll',
  play = true,
  stagger,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !play) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { autoAlpha: 1 });
        return;
      }

      const split = SplitText.create(el, {
        type: by === 'chars' ? 'lines,words,chars' : by === 'words' ? 'lines,words' : 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        aria: 'auto',
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          const targets = by === 'chars' ? self.chars : by === 'words' ? self.words : self.lines;
          return gsap.from(targets, {
            yPercent: 115,
            rotate: by === 'lines' ? 0 : 4,
            duration: by === 'chars' ? 1.4 : 1.2,
            ease: 'expo.out',
            stagger: stagger ?? (by === 'chars' ? 0.025 : by === 'words' ? 0.05 : 0.1),
            delay,
            scrollTrigger:
              trigger === 'scroll'
                ? { trigger: el, start: 'top 88%', once: true }
                : undefined,
          });
        },
      });

      return () => split.revert();
    },
    { dependencies: [play, children], scope: ref },
  );

  return (
    <Tag ref={ref} className={className} style={{ visibility: 'hidden' }}>
      {children}
    </Tag>
  );
}
