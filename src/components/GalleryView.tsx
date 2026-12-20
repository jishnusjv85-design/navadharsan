import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryCategory, GalleryPhotoRecord } from '../types/troupe';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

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

export function GalleryView({ photos, loading }: GalleryViewProps) {
  const [category, setCategory] = useState<'All' | GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return photos;
    return photos.filter((p) => p.category === category);
  }, [photos, category]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered.length]);

  const activePhoto = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      <ScrollReveal className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
          Photo Gallery · {photos.length} Original Frames
        </p>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-balance text-[#141311]">
          Real stage moments from Cochin Navadarshan
        </h1>
        <p className="text-base text-[#525049] leading-relaxed mt-4">
          Authentic performance captures from Cochin Navadarshan’s official YouTube
          channel — spanning headline vocalists, full orchestra setups, dance crews,
          and festival nights.
        </p>
      </ScrollReveal>

      <div className="mt-10 pb-6 border-b border-[#E5E1D8] flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setActiveIndex(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#141311] text-[#FAF9F6]'
                : 'bg-[#F3F1EC] text-[#525049] hover:text-[#141311]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {[1, 2, 3].map((n) => (
            <div key={n} className="aspect-[4/3] bg-[#F3F1EC] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-display text-xl text-[#141311]">No photos in this category</p>
          <button
            type="button"
            onClick={() => setCategory('All')}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer"
          >
            Show All Photos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-10">
          {filtered.map((photo, index) => {
            const isHeroTile = index === 0 && filtered.length >= 3;
            return (
              <ScrollReveal
                key={photo.id}
                delay={(index % 3) * 65}
                className={isHeroTile ? 'md:col-span-8' : 'md:col-span-4'}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="group w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E]"
                >
                  <div
                    className={`overflow-hidden bg-[#141311] border border-[#E5E1D8] ${
                      isHeroTile ? 'aspect-[16/10]' : 'aspect-[16/10]'
                    }`}
                  >
                    <SafeImage
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      fallbackTitle={photo.title}
                      fallbackSubtitle={photo.year}
                    />
                  </div>
                  <div className="mt-3">
                    <p className="font-display text-lg font-medium text-[#141311] group-hover:text-[#A67C2E] transition-colors leading-snug">
                      {photo.title}
                    </p>
                    <p className="text-xs text-[#6B675E] mt-1">
                      {photo.category} · {photo.location} · {photo.year}
                    </p>
                  </div>
                </button>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0C0A]/95 text-[#FAF9F6] flex flex-col justify-between p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
        >
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-xs text-[#C9A45C] tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(filtered.length).padStart(2, '0')}
            </p>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="w-10 h-10 flex items-center justify-center border border-[#3E3A33] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center gap-4 my-4 min-h-0">
            {filtered.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)
                }
                className="hidden sm:flex w-11 h-11 shrink-0 items-center justify-center border border-[#3E3A33] hover:border-[#C9A45C] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div className="max-w-4xl max-h-full w-full flex items-center justify-center overflow-hidden">
              <SafeImage
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                className="max-h-[68vh] w-auto object-contain"
                fallbackTitle={activePhoto.title}
              />
            </div>
            {filtered.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
                className="hidden sm:flex w-11 h-11 shrink-0 items-center justify-center border border-[#3E3A33] hover:border-[#C9A45C] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-2xl font-semibold">{activePhoto.title}</h2>
            <p className="text-sm text-[#D6D2C8] mt-2 leading-relaxed">
              {activePhoto.caption}
            </p>
            <p className="text-xs text-[#9E998E] mt-2">
              {activePhoto.category} · {activePhoto.location} · {activePhoto.year}
              {activePhoto.credit ? ` · ${activePhoto.credit}` : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
