import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { gsap, prefersReducedMotion, scrollToTop, useGSAP } from '../lib/motion';
import { Magnetic } from './fx/Magnetic';
import type { PublicTab } from './TopBar';

const LINKS: { id: PublicTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'legacy', label: 'Legacy & story' },
  { id: 'songs', label: 'Song catalog' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'members', label: 'Artists' },
  { id: 'book', label: 'Book the troupe' },
  { id: 'studio', label: 'Troupe Studio' },
];

const WORD = 'NAVADHARSAN';
const STOPS = [
  [255, 210, 122],
  [240, 180, 67],
  [255, 91, 35],
  [232, 57, 124],
];

/** Colour for letter i of n along the brand gradient (each letter animates on its own). */
function gradientAt(i: number, n: number) {
  const t = (i / (n - 1)) * (STOPS.length - 1);
  const k = Math.min(STOPS.length - 2, Math.floor(t));
  const f = t - k;
  const c = STOPS[k].map((v, j) => Math.round(v + (STOPS[k + 1][j] - v) * f));
  return `rgb(${c.join(',')})`;
}

export function Footer({ onNavigate }: { onNavigate: (tab: PublicTab) => void }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('[data-ft-char]', {
        yPercent: 100,
        duration: 1.3,
        stagger: 0.04,
        ease: 'expo.out',
        scrollTrigger: { trigger: '[data-ft-word]', start: 'top 98%', once: true },
      });
      gsap.from('[data-ft-col]', {
        y: 40,
        autoAlpha: 0,
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: 'top 85%', once: true },
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative bg-ink-2 text-cream overflow-hidden border-t border-cream/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-20 lg:pt-28 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div data-ft-col className="md:col-span-5">
          <p className="font-serif italic text-[clamp(1.8rem,3vw,2.6rem)] leading-tight text-cream/90 max-w-md">
            Live ganamela, orchestra &amp; fusion from Kochi — since {TROUPE_INFO.established}.
          </p>
          <a
            href={`mailto:${TROUPE_INFO.email}`}
            className="mt-8 inline-flex items-center gap-2 font-display text-lg font-semibold text-gold link-draw"
          >
            {TROUPE_INFO.email}
          </a>
          <div className="mt-3 font-mono text-xs text-mute tabular-nums space-x-3">
            {TROUPE_INFO.phones.map((p) => (
              <a key={p} href={`tel:${p.replace(/\s/g, '')}`} className="hover:text-cream transition-colors">
                {p}
              </a>
            ))}
          </div>
        </div>

        <div data-ft-col className="md:col-span-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute mb-5">Explore</p>
          <ul className="space-y-2.5">
            {LINKS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(l.id)}
                  className="text-cream/80 hover:text-gold transition-colors cursor-pointer link-draw"
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div data-ft-col className="md:col-span-4 space-y-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Offices</p>
          {TROUPE_INFO.addresses.map((addr) => (
            <div key={addr.label}>
              <p className="font-semibold text-cream">{addr.label}</p>
              <p className="text-sm text-mute leading-relaxed mt-1">
                {addr.line1}
                <br />
                {addr.line2}
              </p>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            {(['youtube', 'instagram', 'facebook'] as const).map((k) => (
              <a
                key={k}
                href={TROUPE_INFO.socials[k]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-cream/15 text-xs capitalize text-cream/80 hover:bg-cream hover:text-ink transition-colors duration-500"
              >
                {k} <ArrowUpRight className="w-3 h-3" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 mt-16 flex items-center justify-between gap-4 border-t border-cream/10 pt-6 font-mono text-[11px] text-mute">
        <p>
          © {new Date().getFullYear()} {TROUPE_INFO.name} · {TROUPE_INFO.domain}
        </p>
        <Magnetic>
          <button
            type="button"
            onClick={() => scrollToTop()}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full border border-cream/20 flex items-center justify-center text-cream hover:bg-gold hover:text-ink hover:border-gold transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </Magnetic>
      </div>

      <div data-ft-word aria-hidden="true" className="relative mt-6 overflow-hidden select-none">
        <p className="flex justify-center font-display font-extrabold tracking-[-0.06em] leading-[0.78] text-[clamp(3.5rem,15.6vw,16rem)] pb-[0.04em]">
          {WORD.split('').map((c, i) => (
            <span key={i} data-ft-char className="inline-block" style={{ color: gradientAt(i, WORD.length) }}>
              {c}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
