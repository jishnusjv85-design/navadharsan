import type { ReactNode } from 'react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion';
import { SplitHeading } from './fx/SplitHeading';
import { StageLights } from './fx/StageLights';
import { SafeImage } from './SafeImage';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  malayalam?: string;
  intro?: ReactNode;
  image?: string;
  children?: ReactNode;
}

/** Shared cinematic header for inner pages. */
export function PageHero({ eyebrow, title, malayalam, intro, image, children }: PageHeroProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-ph-fade]', { y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.1, delay: 0.35 });
      if (image) {
        gsap.from('[data-ph-img]', { scale: 1.3, autoAlpha: 0, duration: 2.2, ease: 'expo.out' });
        gsap.to('[data-ph-img]', {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      }
      gsap.to('[data-ph-ml]', {
        xPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden pt-36 pb-16 lg:pt-48 lg:pb-24 border-b border-cream/10">
      {image && (
        <div className="absolute inset-0" aria-hidden="true">
          <div data-ph-img className="absolute inset-0">
            <SafeImage src={image} alt="" className="w-full h-full object-cover opacity-35" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/80 to-ink" />
        </div>
      )}
      <StageLights intensity={0.6} />
      {malayalam && (
        <p
          data-ph-ml
          aria-hidden="true"
          className="absolute -bottom-[0.15em] left-0 font-ml font-extrabold text-outline whitespace-nowrap leading-none text-[clamp(6rem,20vw,18rem)] select-none"
        >
          {malayalam}
        </p>
      )}
      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8">
        <p data-ph-fade className="eyebrow mb-8">{eyebrow}</p>
        <SplitHeading
          as="h1"
          by="chars"
          trigger="immediate"
          className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-cream text-balance text-[clamp(3rem,9vw,8.5rem)] max-w-6xl"
        >
          {title}
        </SplitHeading>
        {intro && (
          <div data-ph-fade className="mt-10 max-w-2xl text-lg leading-relaxed text-cream/70">
            {intro}
          </div>
        )}
        {children && <div data-ph-fade className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
