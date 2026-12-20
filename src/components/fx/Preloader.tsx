import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/motion';
import { Equalizer } from './Equalizer';

const SEEN_KEY = 'cn-intro-seen';

function preload(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Opening "house lights down" sequence: a counter runs while fonts and the
 * hero frame load, then the curtain lifts. Shown once per browser session.
 */
export function Preloader({ heroSrc, onDone }: { heroSrc: string; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [skip] = useState(() => {
    try {
      return prefersReducedMotion() || sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (skip) {
      void Promise.all([document.fonts?.ready, preload(heroSrc)]).finally(onDone);
      return;
    }
    const el = root.current;
    if (!el) return;
    const state = { p: 0 };
    let assetsReady = false;
    void Promise.all([document.fonts?.ready, preload(heroSrc)]).finally(() => {
      assetsReady = true;
    });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.from('[data-pl-word]', { yPercent: 120, duration: 1.2, stagger: 0.08, ease: 'expo.out' })
        .to(
          state,
          {
            p: 100,
            duration: 2.2,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(state.p)).padStart(3, '0');
              if (bar.current) bar.current.style.transform = `scaleX(${state.p / 100})`;
            },
          },
          0.1,
        )
        .add(() => {
          // Hold on 100 until the hero frame is actually decoded.
          if (!assetsReady) {
            tl.pause();
            const wait = setInterval(() => {
              if (assetsReady) {
                clearInterval(wait);
                tl.resume();
              }
            }, 60);
          }
        })
        .to('[data-pl-word]', { yPercent: -120, duration: 0.7, stagger: 0.04, ease: 'expo.in' }, '+=0.15')
        .to('[data-pl-meta]', { autoAlpha: 0, duration: 0.4 }, '<')
        .add(() => onDone(), '-=0.1')
        .to('[data-pl-panel]', { yPercent: -100, duration: 1.1, stagger: 0.08, ease: 'expo.inOut' }, '-=0.2')
        .set(el, { display: 'none' })
        .add(() => {
          try {
            sessionStorage.setItem(SEEN_KEY, '1');
          } catch {
            /* private mode */
          }
        });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (skip) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[120]" aria-hidden="true">
      <div data-pl-panel className="absolute inset-0 bg-gold" />
      <div data-pl-panel className="absolute inset-0 bg-ink flex flex-col justify-between p-6 sm:p-10">
        <div data-pl-meta className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
          <span>Kochi · Kerala</span>
          <span className="inline-flex items-center gap-3">
            <Equalizer /> Sound check
          </span>
        </div>

        <div className="text-center">
          <div className="overflow-hidden">
            <p data-pl-word className="font-ml text-gold text-[clamp(1.6rem,4vw,3rem)] font-semibold leading-[1.5]">
              കൊച്ചിൻ നവദർശൻ
            </p>
          </div>
          <div className="overflow-hidden mt-1">
            <p data-pl-word className="font-serif italic text-cream/80 text-[clamp(1.1rem,2vw,1.5rem)]">
              Ganamela · Orchestra · Fusion
            </p>
          </div>
        </div>

        <div data-pl-meta className="flex items-end justify-between gap-6">
          <div className="flex-1 h-px bg-cream/10 overflow-hidden">
            <div ref={bar} className="h-full bg-gold origin-left" style={{ transform: 'scaleX(0)' }} />
          </div>
          <span ref={count} className="font-display font-extrabold text-cream text-[clamp(3rem,10vw,8rem)] leading-none tabular-nums">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
