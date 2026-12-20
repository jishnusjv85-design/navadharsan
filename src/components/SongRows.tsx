import { ArrowUpRight, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { gsap, isFinePointer, prefersReducedMotion, useGSAP } from '../lib/motion';
import { songThumb } from '../lib/media';
import type { SongRecord } from '../types/troupe';

interface SongRowsProps {
  songs: SongRecord[];
  onRequest?: (title: string) => void;
  showNotes?: boolean;
}

/**
 * Editorial setlist. On desktop a stage still floats beside the cursor as
 * you move down the list; rows slide in as they enter the viewport.
 */
export function SongRows({ songs, onRequest, showNotes = false }: SongRowsProps) {
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>('[data-song-row]').forEach((row) => {
        gsap.from(row, {
          y: 40,
          autoAlpha: 0,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: row, start: 'top 94%', once: true },
        });
        const line = row.querySelector('[data-row-line]');
        if (line) {
          gsap.from(line, {
            scaleX: 0,
            transformOrigin: 'left',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: row, start: 'top 94%', once: true },
          });
        }
      });
    },
    { scope: root, dependencies: [songs.length] },
  );

  const fine = typeof window !== 'undefined' && isFinePointer();

  const onMove = contextSafe((e: React.MouseEvent) => {
    if (!preview.current || !fine) return;
    gsap.to(preview.current, { x: e.clientX + 28, y: e.clientY - 110, duration: 0.6, ease: 'power3' });
  });

  const show = contextSafe((idx: number | null) => {
    setActive(idx);
    if (!preview.current || !fine) return;
    gsap.to(preview.current, {
      autoAlpha: idx === null ? 0 : 1,
      scale: idx === null ? 0.6 : 1,
      rotate: idx === null ? -8 : 0,
      duration: 0.6,
      ease: 'expo.out',
    });
  });

  return (
    <div ref={root} onMouseMove={onMove} onMouseLeave={() => show(null)} className="relative">
      {fine && (
        <div
          ref={preview}
          aria-hidden="true"
          className="fixed left-0 top-0 z-30 pointer-events-none w-[300px] aspect-[16/10] rounded-xl overflow-hidden shadow-2xl shadow-black/60"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          {songs.map((song, i) => (
            <img
              key={song.id}
              src={songThumb(song.youtubeUrl, TROUPE_INFO.heroImage)}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-500"
              style={{ opacity: active === i ? 1 : 0, transform: active === i ? 'scale(1)' : 'scale(1.15)' }}
            />
          ))}
        </div>
      )}

      {songs.map((song, idx) => (
        <div
          key={song.id}
          data-song-row
          onMouseEnter={() => show(idx)}
          className="group relative"
        >
          <div data-row-line className="absolute top-0 inset-x-0 h-px bg-cream/12" />
          <div className="relative py-6 lg:py-8 grid grid-cols-12 gap-x-4 gap-y-3 items-center">
            <span className="col-span-2 md:col-span-1 font-mono text-xs text-mute tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <div className="col-span-10 md:col-span-6 transition-transform duration-700 ease-[var(--ease-out-expo)] md:group-hover:translate-x-4">
              <h3 className="font-display font-semibold tracking-tight text-[clamp(1.5rem,3.2vw,2.6rem)] leading-[1.05] text-cream group-hover:text-gold transition-colors duration-500">
                {song.title}
              </h3>
              <p className="mt-1.5 text-sm text-mute">
                {song.movieOrAlbum} <span className="text-cream/25">/</span> {song.originalSinger}
              </p>
              {showNotes && song.notes && (
                <p className="mt-2 text-sm text-cream/55 leading-relaxed max-w-lg">{song.notes}</p>
              )}
            </div>
            <div className="col-span-12 md:col-span-3 flex flex-wrap gap-2 md:justify-center">
              <span className="px-2.5 py-1 rounded-full border border-cream/15 text-[11px] text-cream/70">{song.language}</span>
              <span className="px-2.5 py-1 rounded-full border border-cream/15 text-[11px] text-cream/70">{song.category}</span>
              <span className="px-2.5 py-1 font-mono text-[11px] text-mute tabular-nums">
                {song.musicalKey || '—'} · {song.duration || '—'}
              </span>
            </div>
            <div className="col-span-12 md:col-span-2 flex md:justify-end gap-2">
              {onRequest && (
                <button
                  type="button"
                  onClick={() => onRequest(song.title)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-cream/20 text-xs font-medium text-cream hover:bg-cream hover:text-ink transition-colors duration-500 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Request
                </button>
              )}
              <a
                href={song.youtubeUrl || TROUPE_INFO.socials.youtube}
                target="_blank"
                rel="noreferrer"
                data-cursor="Play"
                aria-label={`Watch ${song.title} on YouTube`}
                className="w-10 h-10 rounded-full bg-cream/5 border border-cream/15 flex items-center justify-center text-cream group-hover:bg-gold group-hover:text-ink group-hover:border-gold group-hover:rotate-45 transition-all duration-500"
              >
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      ))}
      <div className="h-px bg-cream/12" />
    </div>
  );
}
