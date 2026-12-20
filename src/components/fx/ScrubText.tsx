import { useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../../lib/motion';

interface ScrubTextProps {
  children: string;
  className?: string;
}

/** Paragraph whose words light up one by one as the reader scrolls through it. */
export function ScrubText({ children, className = '' }: ScrubTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el, {
        type: 'words',
        aria: 'auto',
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: {
                trigger: el,
                start: 'top 80%',
                end: 'bottom 45%',
                scrub: true,
              },
            },
          );
        },
      });
      return () => split.revert();
    },
    { scope: ref, dependencies: [children] },
  );

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
