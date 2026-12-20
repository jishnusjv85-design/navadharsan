import { useMemo, useState } from 'react';
import { Music2, Search } from 'lucide-react';
import type { SongCategory, SongLanguage, SongRecord } from '../types/troupe';
import { frame } from '../lib/media';
import { PageHero } from './PageHero';
import { SongRows } from './SongRows';

interface SongCatalogViewProps {
  songs: SongRecord[];
  loading: boolean;
  onRequestSongForEvent: (songTitle: string) => void;
}

const LANGUAGES: ('All' | SongLanguage)[] = ['All', 'Malayalam', 'Tamil', 'Hindi', 'Instrumental', 'Folk'];

const CATEGORIES: ('All' | SongCategory)[] = [
  'All',
  'Melody',
  'Fast Beat',
  'Retro Classic',
  'Fusion',
  'Devotional & Folk',
  'Stage Finale',
];

export function SongCatalogView({ songs, loading, onRequestSongForEvent }: SongCatalogViewProps) {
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

  const reset = () => {
    setSearch('');
    setLanguage('All');
    setCategory('All');
  };

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow={`Song catalog · ${songs.length} arrangements`}
        title="A setlist for every generation."
        malayalam="ഗാനമേള"
        image={frame('UDwiB-6-7XE')}
        intro="Live ganamela, retro melodies, fusion instrumentals and Nadanpattu. Hover a song for the stage still, and request any of them straight into your booking."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
        {/* Controls */}
        <div className="sticky top-[72px] z-20 -mx-5 sm:-mx-8 px-5 sm:px-8 py-5 bg-ink/85 backdrop-blur-xl border-b border-cream/10 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
            <label className="relative w-full md:max-w-md">
              <span className="sr-only">Search songs</span>
              <Search className="w-4 h-4 text-mute absolute left-0 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, film or singer…"
                className="field !pl-7 !text-lg"
              />
            </label>
            <p className="font-mono text-xs text-mute tabular-nums">
              <span className="text-cream">{String(filtered.length).padStart(2, '0')}</span> / {String(songs.length).padStart(2, '0')} songs
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="group" aria-label="Filter by language">
            {LANGUAGES.map((lang) => (
              <button key={lang} type="button" aria-pressed={language === lang} onClick={() => setLanguage(lang)} className="chip">
                {lang}
              </button>
            ))}
            <span className="w-px bg-cream/10 mx-2 shrink-0" aria-hidden="true" />
            {CATEGORIES.map((cat) => (
              <button key={cat} type="button" aria-pressed={category === cat} onClick={() => setCategory(cat)} className="chip">
                {cat === 'All' ? 'Any mood' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {loading && songs.length === 0 ? (
            <div className="py-12 space-y-4">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-20 rounded-xl bg-cream/5 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center">
              <Music2 className="w-10 h-10 text-gold mx-auto mb-5" />
              <p className="font-display text-3xl font-bold text-cream">No matching songs</p>
              <p className="text-mute mt-2">Try clearing your filters or search term.</p>
              <button type="button" onClick={reset} className="btn btn-ghost mt-8">
                Reset filters
              </button>
            </div>
          ) : (
            <SongRows key={`${language}-${category}`} songs={filtered} onRequest={onRequestSongForEvent} showNotes />
          )}
        </div>
      </section>
    </div>
  );
}
