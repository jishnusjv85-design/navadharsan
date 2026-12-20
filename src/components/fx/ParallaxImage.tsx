import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion';
import { SafeImage } from '../SafeImage';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** How far (in %) the image drifts inside its frame while scrolling */
  amount?: number;
  /** Curtain-wipe the frame open when it first enters the viewport */
  reveal?: boolean;
  fallbackTitle?: string;
}

export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  amount = 12,
  reveal = true,
  fallbackTitle,
}: ParallaxImageProps) {
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = frame.current;
      if (!el || prefersReducedMotion()) return;
      const img = el.querySelector('[data-parallax-img]');
      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      }
      if (reveal) {
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.5,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
        if (img) {
          gsap.from(img, {
            scale: 1.35,
            duration: 2,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        }
      }
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div data-parallax-img className="absolute inset-x-0 -inset-y-[15%]">
        <SafeImage
          src={src}
          alt={alt}
          className={`w-full h-full object-cover ${imgClassName}`}
          fallbackTitle={fallbackTitle}
        />
      </div>
    </div>
  );
}
