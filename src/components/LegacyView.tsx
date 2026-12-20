import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { useRef } from 'react';
import { LEGACY_TIMELINE, TROUPE_INFO } from '../data/troupeSeed';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion';
import { Magnetic } from './fx/Magnetic';
import { ParallaxImage } from './fx/ParallaxImage';
import { Reveal } from './fx/Reveal';
import { ScrubText } from './fx/ScrubText';
import { SplitHeading } from './fx/SplitHeading';
import { PageHero } from './PageHero';
import { SectionIntro } from './SectionIntro';
import type { PublicTab } from './TopBar';

interface LegacyViewProps {
  onNavigate: (tab: PublicTab) => void;
  onRequestBooking: () => void;
}

const HERITAGE_PILLARS = [
  {
    index: '01',
    title: 'Cinema-grade live orchestration',
    description:
      'Every ganamela set is arranged in-house with dual Korg keyboards, live violins, acoustic and electric guitars, and multi-layered percussion to honor the original Malayalam, Tamil, and Hindi film scores.',
  },
  {
    index: '02',
    title: 'Fusion & instrumental showcases',
    description:
      'Introduced in 2013, the fusion unit blends classical ragas with tenor saxophone, violin duels, mimics music, and theatrical water-drum openings tailored for corporate galas and stage inaugurations.',
  },
  {
    index: '03',
    title: 'Playback & reality-TV collaborations',
    description:
      'From resident stage vocalists to featured guest singers such as K. S. Harishankar, Joby John, Vipin Xavier, and Durga Viswanath, the troupe anchors mega-show lineups shared widely on YouTube and Facebook.',
  },
  {
    index: '04',
    title: 'Traditional Kerala art forms',
    description:
      'Beyond modern concert music, Cochin Navadharsan preserves regional cultural heritage by presenting Kathakali, Kerala Nadanam, Kalaripayattu, and Nadanpattu folk medleys.',
  },
];

/** Card with a soft spotlight that follows the cursor. */
function SpotlightCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-reveal-item
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
      className="group relative rounded-2xl border border-cream/10 bg-ink-2 p-8 lg:p-10 overflow-hidden transition-colors duration-500 hover:border-gold/40"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(240,180,67,0.16), transparent 60%)',
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

export function LegacyView({ onNavigate, onRequestBooking }: LegacyViewProps) {
  const timeline = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        '[data-tl-fill]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-tl-list]', start: 'top 60%', end: 'bottom 60%', scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>('[data-tl-item]').forEach((item) => {
        gsap.from(item.querySelector('[data-tl-body]'), {
          x: 60,
          autoAlpha: 0,
          duration: 1.2,
          scrollTrigger: { trigger: item, start: 'top 80%', once: true },
        });
        gsap.to(item.querySelector('[data-tl-year]'), {
          color: '#f0b443',
          ease: 'none',
          scrollTrigger: { trigger: item, start: 'top 62%', end: 'top 45%', scrub: true },
        });
        gsap.to(item.querySelector('[data-tl-dot]'), {
          scale: 1,
          backgroundColor: '#f0b443',
          scrollTrigger: { trigger: item, start: 'top 60%', toggleActions: 'play none none reverse' },
        });
      });
    },
    { scope: timeline },
  );

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow={`Our legacy · Since ${TROUPE_INFO.established}`}
        title="Fifteen years of Kerala's live stage."
        malayalam="പാരമ്പര്യം"
        image={TROUPE_INFO.leaderPortrait}
        intro={
          <>
            Born in Vennala, Ernakulam, {TROUPE_INFO.name} grew from a tight circle of Kochi orchestra
            musicians into a full-scale ganamela, fusion band and celebrity event troupe performing across
            Kerala and South India.
          </>
        }
      />

      {/* Leader */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6">
            <ParallaxImage
              src={TROUPE_INFO.founderPortrait}
              alt={`${TROUPE_INFO.leader}, founder and music director`}
              className="aspect-[867/805] rounded-2xl"
              amount={5}
              fallbackTitle={TROUPE_INFO.leader}
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <Reveal>
              <p className="eyebrow mb-6">Leadership &amp; direction</p>
            </Reveal>
            <SplitHeading by="chars" className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-[clamp(2.8rem,6vw,5.5rem)] text-cream">
              {TROUPE_INFO.leader}
            </SplitHeading>
            <Reveal delay={0.15}>
              <p className="mt-4 font-serif italic text-2xl text-gold">Founder, music director &amp; chief organizer</p>
              <p className="mt-8 text-lg text-cream/70 leading-relaxed max-w-xl">
                As a music director working in the Malayalam and Tamil film industries, Manoj Navadarshan
                shaped the troupe around disciplined studio rehearsals and versatile live arrangements —
                coordinating full orchestra nights, playback celebrity shows, dance collaborations and
                bespoke wedding ensembles across Ernakulam and beyond.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Magnetic>
                  <button type="button" onClick={() => onNavigate('members')} className="btn btn-ghost">
                    Meet the artists <ArrowRight className="w-4 h-4" />
                  </button>
                </Magnetic>
                <a
                  href={TROUPE_INFO.socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gold link-draw"
                >
                  Live archive on YouTube <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section ref={timeline} className="bg-ink-2 border-y border-cream/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-36 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <p className="eyebrow mb-6">Milestones</p>
              </Reveal>
              <SplitHeading className="font-display font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(2.4rem,4.5vw,4.2rem)] text-cream">
                From Ernakulam stages to mega shows.
              </SplitHeading>
            </div>
          </div>

          <div data-tl-list className="lg:col-span-7 lg:col-start-6 relative">
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-cream/10" aria-hidden="true">
              <div data-tl-fill className="absolute inset-0 origin-top bg-gradient-to-b from-gold via-ember to-rose" />
            </div>
            {LEGACY_TIMELINE.map((item) => (
              <div key={item.year} data-tl-item className="relative pl-12 pb-20 last:pb-0">
                <span
                  data-tl-dot
                  className="absolute left-0 top-4 w-[15px] h-[15px] rounded-full border border-cream/30 bg-ink-2 scale-75"
                  aria-hidden="true"
                />
                <p
                  data-tl-year
                  className="font-display font-extrabold tracking-[-0.05em] leading-none text-[clamp(4rem,9vw,8rem)] text-outline"
                >
                  {item.year}
                </p>
                <div data-tl-body className="mt-4 max-w-xl">
                  <h3 className="font-display text-2xl lg:text-3xl font-semibold text-cream">{item.title}</h3>
                  <p className="mt-3 text-cream/65 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-36">
        <ScrubText className="font-display font-semibold tracking-[-0.025em] leading-[1.12] text-[clamp(1.9rem,4vw,3.8rem)] text-cream max-w-6xl">
          We rehearse like a studio session and perform like it's the last song of the night — because for
          the parish, the temple committee or the couple who booked us, it is the one night that matters.
        </ScrubText>
      </section>

      {/* Pillars */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pb-24 lg:pb-36">
        <SectionIntro eyebrow="Musical identity" title="What defines the Navadharsan sound." />
        <Reveal stagger={0.1} className="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-2 gap-5">
          {HERITAGE_PILLARS.map((p) => (
            <SpotlightCard key={p.index}>
              <p className="font-mono text-xs text-gold tabular-nums">{p.index}</p>
              <h3 className="mt-10 font-display text-3xl font-bold tracking-tight text-cream">{p.title}</h3>
              <p className="mt-4 text-cream/65 leading-relaxed">{p.description}</p>
            </SpotlightCard>
          ))}
        </Reveal>
      </section>

      {/* Roots */}
      <section className="border-t border-cream/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow mb-6">Rooted in Kochi</p>
            </Reveal>
            <SplitHeading className="font-display font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(2.4rem,5vw,4.6rem)] text-cream">
              Rehearsed in Vennala. Managed from Maradu.
            </SplitHeading>
            <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
              <Magnetic>
                <button type="button" onClick={onRequestBooking} className="btn btn-primary">
                  Book the troupe <ArrowRight className="w-4 h-4" />
                </button>
              </Magnetic>
              <Magnetic>
                <button type="button" onClick={() => onNavigate('gallery')} className="btn btn-ghost">
                  View the gallery
                </button>
              </Magnetic>
            </Reveal>
          </div>
          <Reveal stagger={0.12} className="lg:col-span-5 lg:col-start-8 space-y-8">
            {TROUPE_INFO.addresses.map((addr) => (
              <div key={addr.label} data-reveal-item className="flex gap-4 border-t border-cream/12 pt-6">
                <MapPin className="w-5 h-5 text-gold mt-1 shrink-0" />
                <div>
                  <p className="font-display text-2xl font-semibold text-cream">{addr.label}</p>
                  <p className="mt-2 text-cream/60 leading-relaxed">
                    {addr.line1}
                    <br />
                    {addr.line2}
                  </p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
