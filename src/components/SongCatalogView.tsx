import { useMemo, useState } from 'react';
import { ExternalLink, Music2, Plus, Search } from 'lucide-react';
import { TROUPE_INFO } from '../data/troupeSeed';
import type { SongCategory, SongLanguage, SongRecord } from '../types/troupe';

interface SongCatalogViewProps {
  songs: SongRecord[];
  loading: boolean;
  onRequestSongForEvent: (songTitle: string) => void;
}

const LANGUAGES: ('All' | SongLanguage)[] = [
  'All',
  'Malayalam',
  'Tamil',
  'Hindi',
  'Instrumental',
  'Folk',
];

const CATEGORIES: ('All' | SongCategory)[] = [
  'All',
  'Melody',
  'Fast Beat',
  'Retro Classic',
  'Fusion',
  'Devotional & Folk',
  'Stage Finale',
];

export function SongCatalogView({
  songs,
  loading,
  onRequestSongForEvent,
}: SongCatalogViewProps) {
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState<'All' | SongLanguage>('All');
  const [category, setCategory] = useState<'All' | SongCategory>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return songs.filter((song) => {
      if (language !== 'All' && song.language !== language) return false;
      if (category !== 'All' && song.category !== category) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.movieOrAlbum.toLowerCase().includes(q) ||
        song.originalSinger.toLowerCase().includes(q) ||
        song.notes.toLowerCase().includes(q)
      );
    });
  }, [songs, search, language, category]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
          Song Catalog
        </p>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-balance text-[#141311]">
          Repertoire built for every generation in the crowd
        </h1>
        <p className="text-base text-[#525049] leading-relaxed mt-4">
          Browse our live ganamela, retro melody, fusion instrumental, and Nadanpattu
          catalog. Request specific songs directly when submitting your event inquiry.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-10 pb-6 border-b border-[#E5E1D8] space-y-5">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-[#726E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, film, or singer..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCD7CC] text-[#141311] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#A67C2E]"
            />
          </div>

          <p className="font-mono text-xs text-[#6B675E] tabular-nums">
            Showing {filtered.length} of {songs.length} arrangements
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#726E65] mr-1">Language:</span>
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === lang
                  ? 'bg-[#141311] text-[#FAF9F6]'
                  : 'bg-[#F3F1EC] text-[#525049] hover:text-[#141311]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#726E65] mr-1">Mood:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#A67C2E] text-white'
                  : 'bg-[#F3F1EC] text-[#525049] hover:text-[#141311]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List */}
      {loading ? (
        <div className="py-12 space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-14 bg-[#F3F1EC] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border-b border-[#E5E1D8]">
          <Music2 className="w-8 h-8 text-[#A67C2E] mx-auto mb-3" />
          <p className="font-display text-xl text-[#141311]">No matching songs found</p>
          <p className="text-sm text-[#6B675E] mt-1">
            Try clearing your filters or search term to explore the full catalog.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLanguage('All');
              setCategory('All');
            }}
            className="mt-5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E1D8]">
          {filtered.map((song, idx) => (
            <div
              key={song.id}
              className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start lg:items-center hover:bg-white/70 px-2 transition-colors"
            >
              <div className="hidden lg:block lg:col-span-1 font-mono text-xs text-[#8E8A80] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>

              <div className="lg:col-span-4">
                <h2 className="font-display text-xl font-medium text-[#141311]">
                  {song.title}
                </h2>
                <p className="text-xs text-[#6B675E] mt-1">
                  {song.movieOrAlbum} · {song.originalSinger}
                </p>
                {song.notes && (
                  <p className="text-xs text-[#525049] mt-2 leading-relaxed max-w-md">
                    {song.notes}
                  </p>
                )}
              </div>

              <div className="lg:col-span-3 text-xs text-[#525049]">
                {song.language} · {song.category}
              </div>

              <div className="lg:col-span-2 font-mono text-xs text-[#6B675E] tabular-nums">
                <span>{song.musicalKey || '—'}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{song.tempo || '—'}</span>
                <div className="mt-0.5 text-[#8E8A80]">{song.duration || ''}</div>
              </div>

              <div className="lg:col-span-2 flex flex-wrap lg:justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onRequestSongForEvent(song.title)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[#DCD7CC] text-[#141311] hover:border-[#141311] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Request
                </button>
                <a
                  href={song.youtubeUrl || TROUPE_INFO.socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#A67C2E] hover:text-[#141311] transition-colors whitespace-nowrap"
                >
                  YouTube
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
