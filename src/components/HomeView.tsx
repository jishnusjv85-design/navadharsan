import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { PERFORMANCE_FORMATS, SOCIAL_HIGHLIGHTS, TROUPE_INFO } from '../data/troupeSeed';
import { frame } from '../lib/media';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion';
import type { GalleryPhotoRecord, SongRecord } from '../types/troupe';
import { Counter } from './fx/Counter';
import { Equalizer } from './fx/Equalizer';
import { Magnetic } from './fx/Magnetic';
import { Marquee } from './fx/Marquee';
import { ParallaxImage } from './fx/ParallaxImage';
import { Reveal } from './fx/Reveal';
import { RotatingBadge } from './fx/RotatingBadge';
import { ScrubText } from './fx/ScrubText';
import { SplitHeading } from './fx/SplitHeading';
import { StageLights } from './fx/StageLights';
import { SafeImage } from './SafeImage';
import { SectionIntro } from './SectionIntro';
import { SongRows } from './SongRows';
import type { PublicTab } from './TopBar';

interface HomeViewProps {
  songs: SongRecord[];
  gallery: GalleryPhotoRecord[];
  introDone: boolean;
  onNavigate: (tab: PublicTab) => void;
  onRequestBooking: () => void;
}

const ARTISTS = ['K. S. Harishankar', 'Joby John', 'Vipin Xavier', 'Durga Viswanath', 'Prince Nayarambalam', 'Honey Sargam'];
const OCCASIONS = ['Temple Utsavams', 'Church Perunnals', 'Weddings', 'Corporate Galas', 'Mega Shows', 'Cultural Nights'];

// One stage still per performance format, all from the troupe's own channel.
const FORMAT_FRAMES = [frame('5GoyUpYAbi8'), frame('IpfW-liIrXo'), frame('Q0p_9o3xdpk'), frame('j4P1qDiQJTs')];

function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" fill="currentColor" />
    </svg>
  );
}

export function HomeView({ songs, gallery, introDone, onNavigate, onRequestBooking }: HomeViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const featuredSongs = songs.filter((s) => s.featured).slice(0, 5);
  const collage = gallery.slice(0, 9);
  const columns = [collage.slice(0, 3), collage.slice(3, 6), collage.slice(6, 9)];

  /* ---------- Hero intro (runs when the preloader curtain lifts) ---------- */
  useGSAP(
    () => {
      if (!introDone || prefersReducedMotion()) return;
      const tl = gsap.timeline();
      tl.from('[data-hero-media]', { clipPath: 'inset(100% 0% 0% 0% round 16px)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .from('[data-hero-media] img', { scale: 1.3, duration: 2.4, ease: 'expo.out' }, 0.2)
        .from('[data-hero-parallax]', { autoAlpha: 0, duration: 2 }, 0)
        .from('[data-hero-fade]', { y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.08 }, 0.7);
    },
    { scope: root, dependencies: [introDone] },
  );

  /* ---------- Scroll choreography ---------- */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Hero: content drifts up and fades, the stage frame pushes back.
      gsap.to('[data-hero-content]', {
        yPercent: -25,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom 30%', scrub: true },
      });
      gsap.to('[data-hero-parallax]', {
        yPercent: 22,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: { trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true },
      });

      // Formats: pinned horizontal gallery on large screens.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const track = document.querySelector<HTMLElement>('[data-h-track]');
        const section = document.querySelector<HTMLElement>('[data-h-section]');
        if (!track || !section) return;
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.to('[data-h-progress]', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: true },
        });
        // Each card's image counter-drifts inside its frame while the track moves.
        gsap.utils.toArray<HTMLElement>('[data-h-img]').forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -12 },
            {
              xPercent: 12,
              ease: 'none',
              scrollTrigger: {
                trigger: img.parentElement,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          );
        });
      });

      // Collage: three columns travel at different speeds.
      gsap.utils.toArray<HTMLElement>('[data-col]').forEach((col, i) => {
        const speed = [-14, 10, -22][i] ?? 0;
        gsap.fromTo(
          col,
          { yPercent: -speed / 2 },
          {
            yPercent: speed,
            ease: 'none',
            scrollTrigger: { trigger: '[data-collage]', start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      // Watch-live: the frame opens from an inset card to full-bleed.
      gsap.fromTo(
        '[data-expand]',
        { clipPath: 'inset(14% 12% 14% 12% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          ease: 'none',
          scrollTrigger: { trigger: '[data-expand-wrap]', start: 'top 85%', end: 'top 10%', scrub: true },
        },
      );
      gsap.fromTo(
        '[data-expand-img]',
        { scale: 1.25 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-expand-wrap]', start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );

      // Final CTA: giant line slides in from both sides.
      gsap.from('[data-cta-left]', {
        xPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: '[data-cta]', start: 'top bottom', end: 'center center', scrub: true },
      });
      gsap.from('[data-cta-right]', {
        xPercent: 30,
        ease: 'none',
        scrollTrigger: { trigger: '[data-cta]', start: 'top bottom', end: 'center center', scrub: true },
      });

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="bg-ink">
      {/* ================= HERO ================= */}
      <section data-hero className="relative min-h-[100svh] overflow-hidden">
        {/* Ambient layer: the same poster, blurred into a glow behind everything */}
        <div data-hero-parallax className="absolute inset-0" aria-hidden="true">
          <SafeImage
            src={TROUPE_INFO.heroImage}
            alt=""
            className="w-full h-full object-cover scale-125 blur-2xl opacity-45 saturate-150"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,9,8,0.75),rgba(10,9,8,0.45)_40%,var(--color-ink))]" aria-hidden="true" />
        <StageLights intensity={0.5} />

        <div
          data-hero-content
          className="relative min-h-[100svh] max-w-[1440px] mx-auto px-5 sm:px-8 pt-28 pb-14 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center content-center"
        >
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div data-hero-fade className="flex items-center gap-3 mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/70">
              <span className="w-2 h-2 rounded-full bg-ember animate-[pulse-dot_1.6s_ease-in-out_infinite]" />
              Live from Kochi, Kerala · Since {TROUPE_INFO.established}
            </div>

            <SplitHeading
              as="h1"
              by="chars"
              trigger="immediate"
              play={introDone}
              delay={0.15}
              className="font-display font-extrabold uppercase tracking-[-0.045em] leading-[0.84] text-cream text-[clamp(2.5rem,12.4vw,14rem)] lg:text-[5.5vw] 2xl:text-[5.2rem]"
            >
              Cochin Navadharsan
            </SplitHeading>

            <p data-hero-fade className="mt-8 font-serif italic text-[clamp(1.25rem,1.9vw,1.75rem)] leading-snug text-cream/85 max-w-md">
              Ganamela, orchestra &amp; fusion that turns temple grounds, church courtyards and wedding
              halls into <span className="text-gold">concert stages.</span>
            </p>
            <div data-hero-fade className="mt-9 flex flex-wrap gap-3">
              <Magnetic>
                <button type="button" onClick={onRequestBooking} className="btn btn-primary">
                  Book the troupe <ArrowRight className="w-4 h-4" />
                </button>
              </Magnetic>
              <Magnetic>
                <button type="button" onClick={() => onNavigate('songs')} className="btn btn-ghost">
                  Hear the setlist
                </button>
              </Magnetic>
            </div>
          </div>

          {/* The poster itself, shown whole so its own artwork and text stay legible */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div data-hero-poster className="relative">
              <span
                aria-hidden="true"
                className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-gold/30 via-rose/20 to-violet/30 blur-3xl"
              />
              <div
                data-hero-media
                className="relative aspect-[2/1] rounded-2xl overflow-hidden ring-1 ring-cream/15 shadow-2xl shadow-black/60"
              >
                <SafeImage
                  src={TROUPE_INFO.heroImage}
                  alt="Cochin Navadarshan New Year Mega Show — programme bookings open"
                  className="w-full h-full object-cover"
                  fallbackTitle="Cochin Navadharsan"
                />
              </div>
              <div data-hero-fade className="mt-4 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                <span className="inline-flex items-center gap-3">
                  <Equalizer bars={5} /> New Year Mega Show
                </span>
                <span className="text-cream/70">Bookings open</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <section aria-label="Featured voices and occasions" className="relative py-10 sm:py-16 overflow-hidden">
        <Marquee duration={38} className="py-2">
          {ARTISTS.map((name) => (
            <span key={name} className="flex items-center gap-8 pr-8">
              <span className="font-display font-bold uppercase tracking-[-0.03em] text-[clamp(2.5rem,7vw,6.5rem)] leading-none text-cream">
                {name}
              </span>
              <Star className="w-8 h-8 sm:w-12 sm:h-12 text-gold" />
            </span>
          ))}
        </Marquee>
        <div className="-rotate-2 mt-6 sm:mt-10 bg-gold text-ink py-4 sm:py-5 scale-105">
          <Marquee duration={26} reverse>
            {OCCASIONS.map((o) => (
              <span key={o} className="flex items-center gap-6 pr-6">
                <span className="font-display font-bold uppercase tracking-tight text-xl sm:text-3xl">{o}</span>
                <Star className="w-5 h-5" />
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* ================= MANIFESTO ================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-3">
            <Reveal>
              <p className="eyebrow">(01) The troupe</p>
            </Reveal>
          </div>
          <div className="lg:col-span-9">
            <ScrubText className="font-display font-semibold tracking-[-0.025em] leading-[1.12] text-cream text-[clamp(1.9rem,4.2vw,4rem)]">
              Since 2009, music director Manoj Navadarshan and a close circle of Kochi stage musicians have
              brought cinema-grade live orchestration to Kerala's festival nights — honouring every original
              film score, note for note, in front of crowds of thousands.
            </ScrubText>
          </div>
        </div>

        <div className="mt-20 lg:mt-32 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5">
            <ParallaxImage
              src={TROUPE_INFO.founderPortrait}
              alt={`${TROUPE_INFO.leader}, founder and music director`}
              className="aspect-[867/805] rounded-2xl"
              amount={5}
              fallbackTitle={TROUPE_INFO.leader}
            />
            <Reveal className="mt-5 flex items-center justify-between text-sm">
              <span className="text-cream">{TROUPE_INFO.leader}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">Founder · Music director</span>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between gap-12">
            <Reveal stagger={0.1} className="grid grid-cols-2 gap-x-8 gap-y-14">
              {[
                { node: <Counter from={1990} to={2009} />, label: 'Founded in Vennala, Kochi' },
                { node: <Counter to={15} suffix="+" />, label: 'Years of live festival seasons' },
                { node: <Counter to={16} />, label: 'Musicians on a full ganamela stage' },
                { node: <Counter to={4} />, label: 'Signature performance formats' },
              ].map((s) => (
                <div key={s.label} data-reveal-item className="border-t border-cream/15 pt-6">
                  <p className="font-display font-bold tracking-[-0.04em] text-[clamp(3rem,6vw,5.5rem)] leading-none text-cream">
                    {s.node}
                  </p>
                  <p className="mt-3 text-sm text-mute max-w-[16rem]">{s.label}</p>
                </div>
              ))}
            </Reveal>
            <Reveal delay={0.2}>
              <button type="button" onClick={() => onNavigate('legacy')} className="group inline-flex items-center gap-4 cursor-pointer">
                <span className="w-14 h-14 rounded-full border border-cream/20 flex items-center justify-center group-hover:bg-gold group-hover:border-gold group-hover:text-ink transition-all duration-500">
                  <ArrowRight className="w-5 h-5 transition-transform duration-500 group-hover:-rotate-45" />
                </span>
                <span className="font-display text-xl font-semibold link-draw">Read the full story</span>
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= FORMATS (horizontal pin) ================= */}
      <section data-h-section className="relative bg-ink-2 overflow-hidden lg:h-screen">
        <div data-h-track className="flex flex-col lg:flex-row lg:h-full lg:w-max">
          <div className="lg:w-[42vw] shrink-0 px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))] lg:pr-16 pt-24 pb-12 lg:py-0 flex flex-col justify-center">
            <p className="eyebrow mb-6">(02) Stage formats</p>
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(2.6rem,5vw,5rem)] text-cream">
              Four ways to light up a <span className="font-serif italic font-normal text-gold">stage.</span>
            </h2>
            <p className="mt-6 text-cream/60 max-w-sm leading-relaxed">
              From a full 16-piece ganamela to a heritage Kathakali segment — each format is rehearsed
              in Vennala and built for Kerala crowds.
            </p>
            <div className="hidden lg:flex items-center gap-4 mt-12">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Scroll</span>
              <div className="w-40 h-px bg-cream/15 overflow-hidden">
                <div data-h-progress className="h-full bg-gold origin-left" style={{ transform: 'scaleX(0)' }} />
              </div>
            </div>
          </div>

          {PERFORMANCE_FORMATS.map((fmt, i) => (
            <article
              key={fmt.code}
              className="group relative shrink-0 px-5 sm:px-8 lg:px-0 lg:pr-8 pb-10 lg:pb-0 lg:w-[min(46vw,640px)] lg:h-full flex items-center"
            >
              <div className="relative w-full lg:h-[72vh] rounded-2xl overflow-hidden border border-cream/10 bg-ink">
                <div className="relative aspect-[4/3] lg:aspect-auto lg:absolute lg:inset-0 overflow-hidden">
                  <div data-h-img className="absolute inset-y-0 -inset-x-[14%]">
                    <SafeImage
                      src={FORMAT_FRAMES[i]}
                      alt={fmt.title}
                      className="w-full h-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                      fallbackTitle={fmt.title}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
                </div>
                <span className="absolute top-5 right-6 font-display font-extrabold text-outline text-[clamp(4rem,9vw,8rem)] leading-none">
                  {fmt.code}
                </span>
                <div className="relative lg:absolute lg:inset-x-0 lg:bottom-0 p-6 lg:p-9">
                  <h3 className="font-display font-bold tracking-[-0.02em] text-[clamp(1.7rem,2.6vw,2.6rem)] leading-[1.02] text-cream">
                    {fmt.title}
                  </h3>
                  <p className="mt-3 text-sm lg:text-[15px] text-cream/70 leading-relaxed max-w-md">{fmt.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {fmt.idealFor.split('·').map((t) => (
                      <span key={t} className="px-3 py-1 rounded-full bg-cream/10 backdrop-blur text-[11px] text-cream/85">
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
          <div className="hidden lg:block shrink-0 w-[8vw]" />
        </div>
      </section>

      {/* ================= STAGE COLLAGE ================= */}
      <section data-collage className="relative py-24 lg:py-40 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
          <SectionIntro
            eyebrow={`(03) From the stage · ${gallery.length} frames`}
            title="Lights. Crowd. Encore."
            aside={
              <Magnetic>
                <button type="button" onClick={() => onNavigate('gallery')} className="btn btn-ghost">
                  Open the gallery <ArrowUpRight className="w-4 h-4" />
                </button>
              </Magnetic>
            }
          />
          <div className="mt-16 lg:mt-24 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:h-[120vh] lg:overflow-hidden">
            {columns.map((col, ci) => (
              <div
                key={ci}
                data-col
                className={`flex flex-col gap-3 sm:gap-5 ${ci === 2 ? 'hidden md:flex' : ''} ${ci === 1 ? 'lg:pt-24' : ''}`}
              >
                {col.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    data-cursor="View"
                    onClick={() => onNavigate('gallery')}
                    className="group relative block w-full overflow-hidden rounded-xl cursor-pointer"
                  >
                    <div className="aspect-[4/5] overflow-hidden">
                      <SafeImage
                        src={photo.imageUrl}
                        alt={photo.title}
                        className="w-full h-full object-cover grayscale-[35%] transition-all duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:grayscale-0 group-hover:scale-110"
                        fallbackTitle={photo.title}
                      />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-ink/90 to-transparent translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700 text-left">
                      <p className="text-sm font-semibold text-cream leading-snug">{photo.title}</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold mt-1">{photo.category}</p>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SETLIST ================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 pb-24 lg:pb-40">
        <SectionIntro
          eyebrow="(04) Signature setlist"
          title="Songs the crowd sings back."
          aside={
            <button type="button" onClick={() => onNavigate('songs')} className="group inline-flex items-center gap-3 text-sm font-semibold text-cream cursor-pointer">
              <span className="link-draw">All {songs.length} arrangements</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
            </button>
          }
        />
        <div className="mt-14 lg:mt-20">
          <SongRows songs={featuredSongs} />
        </div>
      </section>

      {/* ================= WATCH LIVE (expanding frame) ================= */}
      <section data-expand-wrap className="relative h-[90vh] lg:h-[120vh]">
        <div data-expand className="sticky top-0 h-[90vh] lg:h-screen overflow-hidden">
          <div data-expand-img className="absolute inset-0">
            <SafeImage src={frame('IUGN-zN1eF4')} alt="High-energy trio on the Navadarshan stage" className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-ink/55" />
          <StageLights intensity={0.8} />
          <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
            <p className="eyebrow mb-6">(05) Watch live</p>
            <h2 className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[clamp(3rem,10vw,10rem)] text-cream">
              Feel the
              <br />
              <span className="font-serif italic normal-case font-normal text-gold tracking-normal">festival night</span>
            </h2>
            <a
              href={TROUPE_INFO.socials.youtube}
              target="_blank"
              rel="noreferrer"
              data-cursor="Play"
              className="group mt-10 text-cream"
              aria-label="Watch Cochin Navadarshan live on YouTube"
            >
              <RotatingBadge text="Watch on YouTube • Full live recordings • " className="w-32 h-32 sm:w-40 sm:h-40" />
            </a>
          </div>
        </div>
      </section>

      {/* ================= CHANNELS ================= */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-24 lg:py-40">
        <SectionIntro eyebrow="(06) Follow the troupe" title="Backstage, every week." />
        <div className="mt-14 lg:mt-20 border-t border-cream/12">
          {SOCIAL_HIGHLIGHTS.map((social) => (
            <Reveal key={social.platform}>
              <a
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="group relative grid grid-cols-12 gap-4 items-center py-8 lg:py-10 border-b border-cream/12 overflow-hidden"
              >
                <span className="absolute inset-0 bg-gold origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-700 ease-[var(--ease-out-expo)]" />
                <span className="relative col-span-9 md:col-span-5 font-display font-bold tracking-[-0.03em] text-[clamp(2.2rem,5.5vw,5rem)] leading-none text-cream group-hover:text-ink transition-colors duration-500 group-hover:translate-x-4 transform-gpu ease-[var(--ease-out-expo)] duration-700">
                  {social.platform}
                </span>
                <span className="relative hidden md:block md:col-span-5 text-sm text-cream/60 group-hover:text-ink/80 transition-colors duration-500 leading-relaxed">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-gold group-hover:text-ink mb-2">{social.handle}</span>
                  {social.description}
                </span>
                <span className="relative col-span-3 md:col-span-2 flex justify-end">
                  <span className="w-14 h-14 rounded-full border border-cream/20 group-hover:border-ink flex items-center justify-center text-cream group-hover:text-ink transition-all duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= BOOKING CTA ================= */}
      <section data-cta className="relative overflow-hidden py-24 lg:py-36 border-t border-cream/10">
        <StageLights intensity={0.5} />
        <div className="relative text-center">
          <p className="eyebrow justify-center mb-10">Dec – May dates fill first</p>
          <h2 className="font-display font-extrabold uppercase tracking-[-0.05em] leading-[0.85] text-[clamp(3.2rem,12vw,12rem)]">
            <span data-cta-left className="block text-cream whitespace-nowrap">Let&apos;s light up</span>
            <span data-cta-right className="block text-gradient whitespace-nowrap">your stage</span>
          </h2>
          <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-6">
            <Magnetic strength={0.4}>
              <button
                type="button"
                onClick={onRequestBooking}
                className="group relative w-40 h-40 rounded-full bg-gold text-ink font-display font-bold text-lg flex flex-col items-center justify-center gap-1 cursor-pointer overflow-hidden"
              >
                <span className="absolute inset-0 bg-cream scale-0 group-hover:scale-100 rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)]" />
                <span className="relative">Book now</span>
                <ArrowDown className="relative w-5 h-5 -rotate-90 transition-transform duration-500 group-hover:rotate-[-45deg]" />
              </button>
            </Magnetic>
            <div className="text-center sm:text-left">
              <a href={`tel:${TROUPE_INFO.primaryPhoneRaw}`} className="block font-display text-2xl font-semibold text-cream link-draw w-fit mx-auto sm:mx-0">
                {TROUPE_INFO.phones[0]}
              </a>
              <a
                href={TROUPE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-mute hover:text-gold transition-colors"
              >
                Or message on WhatsApp <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
