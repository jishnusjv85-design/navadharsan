import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import {
  PERFORMANCE_FORMATS,
  SOCIAL_HIGHLIGHTS,
  TROUPE_INFO,
} from '../data/troupeSeed';
import type { GalleryPhotoRecord, SongRecord } from '../types/troupe';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import type { PublicTab } from './TopBar';

interface HomeViewProps {
  songs: SongRecord[];
  gallery: GalleryPhotoRecord[];
  onNavigate: (tab: PublicTab) => void;
  onRequestBooking: () => void;
}

export function HomeView({
  songs,
  gallery,
  onNavigate,
  onRequestBooking,
}: HomeViewProps) {
  // Show a rich 9-photo real live-stage mosaic grid on Home
  const stageGridPhotos = gallery.slice(0, 9);
  const featuredSongs = songs.filter((s) => s.featured).slice(0, 4);

  return (
    <div className="bg-[#FAF9F6]">
      {/* Hero Split Section on Deep Velvet Auditorium Canvas */}
      <section className="bg-[#141311] text-[#FAF9F6]">
        <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <ScrollReveal className="lg:col-span-6 flex flex-col justify-center" yOffset={16}>
              <p className="text-xs font-medium tracking-wide text-[#C9A45C] mb-5">
                Kochi, Kerala · Established {TROUPE_INFO.established}
              </p>
              <h1
                className="font-display font-semibold text-balance leading-[1.08] tracking-tight text-[#FAF9F6]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)' }}
              >
                Live ganamela and orchestral music from Kochi.
              </h1>
              <p className="text-base text-[#D6D2C8] leading-relaxed mt-6 max-w-xl">
                {TROUPE_INFO.name} ({TROUPE_INFO.altSpelling}), organized by music
                director {TROUPE_INFO.leader}, brings playback-grade vocals including
                K. S. Harishankar, Joby John, Vipin Xavier, and Durga Viswanath to
                temple festivals, church feasts, weddings, and mega shows.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-8">
                <button
                  type="button"
                  onClick={onRequestBooking}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#C9A45C] text-[#141311] hover:bg-[#D8B56E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book the Troupe
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('songs')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#FAF9F6] border border-[#3E3A33] hover:border-[#C9A45C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore Song Catalog
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal className="lg:col-span-6 flex" delay={120} yOffset={24}>
              <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:min-h-[420px] overflow-hidden border border-[#2C2924]">
                <SafeImage
                  src={TROUPE_INFO.heroImage}
                  alt="Cochin Navadarshan live ganamela orchestra on stage"
                  className="w-full h-full object-cover"
                  fallbackTitle="Cochin Navadharsan"
                  fallbackSubtitle="Live Stage Orchestra, Kochi"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end p-5">
                  <p className="text-xs text-[#E8E4DA]">
                    Original live stage recording · Pramadavanam Veendum, Cochin Navadarshan
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Full-width 4-column metrics strip below hero split */}
          <ScrollReveal delay={180} className="mt-14 pt-10 border-t border-[#2A2824] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF9F6] tabular-nums">
                2009
              </p>
              <p className="text-xs text-[#B5B0A4] mt-1">
                Established in Vennala, Kochi
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF9F6] tabular-nums">
                15+ yrs
              </p>
              <p className="text-xs text-[#B5B0A4] mt-1">
                Live festivals, feasts &amp; weddings
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF9F6] tabular-nums">
                {gallery.length} photos
              </p>
              <p className="text-xs text-[#B5B0A4] mt-1">
                Original stage concert archive
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-[#FAF9F6] tabular-nums">
                2 offices
              </p>
              <p className="text-xs text-[#B5B0A4] mt-1">
                Vennala Studio &amp; Maradu, Ernakulam
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Performance Formats Section */}
      <section className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
              Stage Offerings
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-balance text-[#141311]">
              Four performance formats crafted for Kerala stages
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('legacy')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141311] hover:text-[#A67C2E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Read Our Legacy
            <ArrowRight className="w-4 h-4" />
          </button>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 border-t border-[#E5E1D8] pt-10">
          {PERFORMANCE_FORMATS.map((fmt, idx) => (
            <ScrollReveal
              key={fmt.code}
              delay={idx * 70}
              className="pb-8 border-b border-[#E5E1D8] flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-[#A67C2E] tabular-nums mb-2">
                  {fmt.code}.
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#141311]">
                  {fmt.title}
                </h3>
                <p className="text-sm text-[#525049] leading-relaxed mt-3">
                  {fmt.description}
                </p>
              </div>
              <p className="text-xs text-[#726E65] mt-5">{fmt.idealFor}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Expanded Live Stage Photo Grid (9 real YouTube concert shots) */}
      <section className="bg-[#F3F1EC] border-y border-[#E5E1D8]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-2">
                Live Stage Grid
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#141311]">
                Original concert frames from Cochin Navadarshan
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141311] hover:text-[#A67C2E] transition-colors cursor-pointer whitespace-nowrap"
            >
              Open all {gallery.length} photos
              <ArrowRight className="w-4 h-4" />
            </button>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stageGridPhotos.map((photo, idx) => (
              <ScrollReveal key={photo.id} delay={(idx % 3) * 80}>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="group w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E]"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#141311] border border-[#DDD8CD]">
                    <SafeImage
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      fallbackTitle={photo.title}
                      fallbackSubtitle={photo.year}
                    />
                  </div>
                  <p className="font-display text-lg font-medium text-[#141311] mt-3 group-hover:text-[#A67C2E] transition-colors leading-snug">
                    {photo.title}
                  </p>
                  <p className="text-xs text-[#6B675E] mt-1">
                    {photo.category} · {photo.year}
                  </p>
                </button>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Repertoire Preview */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-2">
              Live Repertoire
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#141311]">
              Signature songs from the catalog
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('songs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141311] hover:text-[#A67C2E] transition-colors cursor-pointer whitespace-nowrap"
          >
            View all {songs.length} songs
            <ArrowRight className="w-4 h-4" />
          </button>
        </ScrollReveal>

        <div className="divide-y divide-[#E5E1D8] border-y border-[#E5E1D8]">
          {featuredSongs.map((song, idx) => (
            <ScrollReveal key={song.id} delay={idx * 60}>
              <div className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-[#F3F1EC]/60 px-2 transition-colors">
                <div className="md:col-span-5">
                  <p className="font-display text-lg font-medium text-[#141311]">
                    {song.title}
                  </p>
                  <p className="text-xs text-[#6B675E] mt-0.5">
                    {song.movieOrAlbum} · {song.originalSinger}
                  </p>
                </div>
                <div className="md:col-span-4 text-xs text-[#525049]">
                  {song.language} · {song.category}
                </div>
                <div className="md:col-span-2 font-mono text-xs text-[#6B675E] tabular-nums">
                  {song.musicalKey} · {song.duration}
                </div>
                <div className="md:col-span-1 flex md:justify-end">
                  <a
                    href={song.youtubeUrl || TROUPE_INFO.socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Watch ${song.title} on YouTube`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#A67C2E] hover:text-[#141311] transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Social Media Hub */}
      <section className="bg-[#141311] text-[#FAF9F6] border-t border-[#2A2824]">
        <div className="max-w-[1200px] mx-auto px-6 py-20">
          <ScrollReveal className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#C9A45C] mb-3">
              Official Channels
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-balance">
              Follow Cochin Navadharsan across social media
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#2A2824] pt-10">
            {SOCIAL_HIGHLIGHTS.map((social, idx) => (
              <ScrollReveal key={social.platform} delay={idx * 80}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between h-full pb-6 border-b border-[#2A2824] hover:border-[#C9A45C] transition-colors"
                >
                  <div>
                    <p className="font-mono text-xs text-[#C9A45C]">{social.handle}</p>
                    <h3 className="font-display text-2xl font-semibold mt-2 text-[#FAF9F6]">
                      {social.platform}
                    </h3>
                    <p className="text-sm text-[#C8C3B8] leading-relaxed mt-3">
                      {social.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C9A45C] mt-6 group-hover:text-white transition-colors">
                    {social.cta}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </a>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
