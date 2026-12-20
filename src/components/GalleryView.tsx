import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { frame } from '../lib/media';
import { gsap, prefersReducedMotion, setScrollLocked, useGSAP } from '../lib/motion';
import type { GalleryCategory, GalleryPhotoRecord } from '../types/troupe';
import { PageHero } from './PageHero';
import { SafeImage } from './SafeImage';

interface GalleryViewProps {
  photos: GalleryPhotoRecord[];
  loading: boolean;
}

const CATEGORIES: ('All' | GalleryCategory)[] = [
  'All',
  'Ganamela',
  'Temple Festival',
  'Fusion',
  'Wedding',
  'Rehearsal',
  'Mega Show',
];

// A rhythm of tall / wide tiles so the wall reads like a contact sheet, not a grid.
const SPANS = [
  'md:col-span-7 aspect-[16/10]',
  'md:col-span-5 aspect-[4/5] md:aspect-auto',
  'md:col-span-4 aspect-[4/5]',
  'md:col-span-4 aspect-[4/5]',
  'md:col-span-4 aspect-[4/5]',
  'md:col-span-5 aspect-[4/5] md:aspect-auto',
  'md:col-span-7 aspect-[16/10]',
];

export function GalleryView({ photos, loading }: GalleryViewProps) {
  const [category, setCategory] = useState<'All' | GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => (category === 'All' ? photos : photos.filter((p) => p.category === category)),
    [photos, category],
  );

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>('[data-tile]').forEach((tile) => {
        const img = tile.querySelector('img, [role="img"]');
        gsap.fromTo(
          tile,
          { clipPath: 'inset(0% 0% 100% 0% round 16px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: tile, start: 'top 92%', once: true },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.4 },
            { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: tile, start: 'top 92%', once: true } },
          );
        }
      });
    },
    { scope: grid, dependencies: [filtered] , revertOnUpdate: true },
  );

  const step = (dir: 1 | -1) =>
    setActiveIndex((prev) => (prev === null ? null : (prev + dir + filtered.length) % filtered.length));

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, filtered.length]);

  const isOpen = activeIndex !== null;
  useEffect(() => {
    setScrollLocked(isOpen);
    if (isOpen && box.current && !prefersReducedMotion()) {
      gsap.fromTo(box.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' });
    }
    return () => setScrollLocked(false);
  }, [isOpen]);

  // Each photo change: the frame wipes in.
  useEffect(() => {
    if (activeIndex === null || prefersReducedMotion()) return;
    gsap.fromTo(
      '[data-lb-img]',
      { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.08 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: 'expo.out' },
    );
    gsap.fromTo('[data-lb-text]', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.06, delay: 0.15 });
  }, [activeIndex]);

  const activePhoto = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow={`Gallery · ${photos.length} original frames`}
        title="Real nights. Real crowds."
        malayalam="വേദി"
        image={frame('bhyZyjQXBXg')}
        intro="Stage captures from Cochin Navadarshan's official channel — headline vocalists, full orchestra setups, dance crews and festival nights across Kerala."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-8 border-b border-cream/10" role="group" aria-label="Filter photos">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? photos.length : photos.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => {
                  setCategory(cat);
                  setActiveIndex(null);
                }}
                className="chip"
              >
                {cat} <span className="opacity-50 ml-1 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        {loading && photos.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[4/5] rounded-2xl bg-cream/5 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-3xl font-bold text-cream">Nothing in this category yet</p>
            <button type="button" onClick={() => setCategory('All')} className="btn btn-ghost mt-8">
              Show all photos
            </button>
          </div>
        ) : (
          <div ref={grid} className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 mt-10">
            {filtered.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                data-tile
                data-cursor="Open"
                onClick={() => setActiveIndex(index)}
                className={`group relative overflow-hidden rounded-2xl bg-ink-2 cursor-pointer text-left ${SPANS[index % SPANS.length]}`}
              >
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
                  fallbackTitle={photo.title}
                  fallbackSubtitle={photo.year}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="absolute top-4 left-4 font-mono text-[10px] text-cream/70 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="absolute inset-x-0 bottom-0 p-5 lg:p-6">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                    {photo.category} · {photo.year}
                  </span>
                  <span className="block mt-2 font-display text-xl lg:text-2xl font-semibold leading-tight text-cream transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1">
                    {photo.title}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          ref={box}
          className="fixed inset-0 z-[80] bg-ink/97 backdrop-blur-xl text-cream flex flex-col p-5 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-xs text-mute tabular-nums">
              <span className="text-gold">{String(activeIndex + 1).padStart(2, '0')}</span> / {String(filtered.length).padStart(2, '0')}
            </p>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close"
              className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center hover:bg-cream hover:text-ink transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center py-6">
            <div data-lb-img className="relative max-w-6xl w-full h-full flex items-center justify-center overflow-hidden rounded-xl">
              <SafeImage
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-full max-w-full object-contain rounded-xl"
                fallbackTitle={activePhoto.title}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="md:col-span-8">
              <p data-lb-text className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                {activePhoto.category} · {activePhoto.location} · {activePhoto.year}
              </p>
              <h2 data-lb-text className="mt-2 font-display text-3xl lg:text-4xl font-bold tracking-tight">
                {activePhoto.title}
              </h2>
              <p data-lb-text className="mt-2 text-cream/60 max-w-2xl leading-relaxed">
                {activePhoto.caption}
              </p>
            </div>
            {filtered.length > 1 && (
              <div className="md:col-span-4 flex md:justify-end gap-3">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => step(-1)}
                  className="w-14 h-14 rounded-full border border-cream/20 flex items-center justify-center hover:bg-cream hover:text-ink transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => step(1)}
                  className="w-14 h-14 rounded-full bg-gold text-ink flex items-center justify-center hover:bg-cream transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
