import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { frame } from '../lib/media';
import { gsap, prefersReducedMotion, setScrollLocked, useGSAP } from '../lib/motion';
import type { MemberRecord, MemberSection } from '../types/troupe';
import { PageHero } from './PageHero';
import { SafeImage } from './SafeImage';

interface MemberDirectoryViewProps {
  members: MemberRecord[];
  loading: boolean;
}

const SECTIONS: ('All' | MemberSection)[] = [
  'All',
  'Leadership',
  'Vocals',
  'Fusion & Winds',
  'Keys & Strings',
  'Percussion',
  'Sound & Stage',
];

function getInitials(name: string): string {
  return name
    .replace(/\(.*\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function Portrait({ member, className = '' }: { member: MemberRecord; className?: string }) {
  if (member.photoUrl) {
    return (
      <SafeImage
        src={member.photoUrl}
        alt={member.name}
        className={`w-full h-full object-cover ${className}`}
        fallbackTitle={member.name}
        fallbackSubtitle={member.section}
      />
    );
  }
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-ink-3 to-ink">
      <span className="font-display text-6xl font-extrabold text-gold tracking-tight">{getInitials(member.name)}</span>
      <span className="text-xs text-mute mt-2">{member.section}</span>
    </div>
  );
}

export function MemberDirectoryView({ members, loading }: MemberDirectoryViewProps) {
  const [section, setSection] = useState<'All' | MemberSection>('All');
  const [selected, setSelected] = useState<MemberRecord | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const base = section === 'All' ? members : members.filter((m) => m.section === section);
    return [...base].sort((a, b) => Number(b.isLead) - Number(a.isLead));
  }, [members, section]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card, i) => {
        gsap.from(card, {
          y: 80,
          autoAlpha: 0,
          rotate: i % 2 ? 2 : -2,
          duration: 1.3,
          delay: (i % 3) * 0.08,
          scrollTrigger: { trigger: card, start: 'top 92%', once: true },
        });
      });
    },
    { scope: grid, dependencies: [filtered], revertOnUpdate: true },
  );

  useEffect(() => {
    setScrollLocked(!!selected);
    if (selected && drawer.current && !prefersReducedMotion()) {
      gsap.fromTo(drawer.current, { xPercent: 100 }, { xPercent: 0, duration: 0.9, ease: 'expo.out' });
      gsap.fromTo('[data-dr-item]', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.06, delay: 0.25, duration: 0.9 });
    }
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setScrollLocked(false);
    };
  }, [selected]);

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Artists & ensemble"
        title="The voices behind the night."
        malayalam="കലാകാരന്മാർ"
        image={frame('Q0p_9o3xdpk')}
        intro="Leadership, resident musicians, playback collaborators, the dance crew and stage artists — captured live on the Cochin Navadarshan stage."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-8 border-b border-cream/10" role="group" aria-label="Filter by section">
          {SECTIONS.map((sec) => (
            <button key={sec} type="button" aria-pressed={section === sec} onClick={() => setSection(sec)} className="chip">
              {sec}
            </button>
          ))}
        </div>

        {loading && members.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-10">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[3/4] rounded-2xl bg-cream/5 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-24 text-center font-display text-2xl text-mute">No artists listed in this section yet.</p>
        ) : (
          <div ref={grid} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {filtered.map((member, idx) => {
              const feature = idx === 0 && member.isLead && section === 'All';
              return (
                <button
                  key={member.id}
                  type="button"
                  data-card
                  data-cursor="Profile"
                  onClick={() => setSelected(member)}
                  className={`group relative overflow-hidden rounded-2xl bg-ink-2 text-left cursor-pointer ${
                    feature ? 'sm:col-span-2 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto' : 'aspect-[3/4]'
                  }`}
                >
                  <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.07]">
                    <Portrait member={member} className="object-top grayscale-[60%] group-hover:grayscale-0 transition-[filter] duration-700" />
                  </div>
                  <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                  <span className="absolute top-5 right-5 w-11 h-11 rounded-full bg-cream/10 backdrop-blur flex items-center justify-center text-cream opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-6 lg:p-7">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                      {member.section} · {member.yearsActive}
                    </span>
                    <span
                      className={`block mt-2 font-display font-bold tracking-tight leading-[1] text-cream ${
                        feature ? 'text-[clamp(2rem,4vw,3.6rem)]' : 'text-2xl lg:text-[1.75rem]'
                      }`}
                    >
                      {member.name}
                    </span>
                    <span className="block mt-2 text-sm text-cream/65">{member.role}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={selected.name}>
          <button
            type="button"
            aria-label="Close profile"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-ink/70 backdrop-blur-sm cursor-pointer"
          />
          <div
            ref={drawer}
            data-lenis-prevent
            className="absolute right-0 top-0 h-full w-full sm:w-[min(560px,92vw)] bg-ink-2 border-l border-cream/10 overflow-y-auto"
          >
            <div className="relative aspect-[4/3]">
              <Portrait member={selected} className="object-top" />
              <span className="absolute inset-0 bg-gradient-to-t from-ink-2 to-transparent" />
              <button
                type="button"
                aria-label="Close profile"
                onClick={() => setSelected(null)}
                className="absolute top-5 right-5 w-12 h-12 rounded-full bg-ink/60 backdrop-blur border border-cream/20 flex items-center justify-center text-cream hover:bg-cream hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-7 sm:p-10 -mt-16 relative">
              <p data-dr-item className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                {selected.section} · {selected.yearsActive}
              </p>
              <h2 data-dr-item className="mt-3 font-display text-4xl font-extrabold tracking-tight text-cream leading-[1]">
                {selected.name}
              </h2>
              <p data-dr-item className="mt-3 font-serif italic text-xl text-cream/80">
                {selected.role}
              </p>
              <p data-dr-item className="mt-8 text-cream/70 leading-relaxed">
                {selected.bio}
              </p>
              <dl data-dr-item className="mt-8 border-t border-cream/10 divide-y divide-cream/10 text-sm">
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute pt-0.5">Instruments</dt>
                  <dd className="col-span-2 text-cream">{selected.instruments}</dd>
                </div>
                {selected.notableShow && (
                  <div className="py-4 grid grid-cols-3 gap-4">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute pt-0.5">Highlights</dt>
                    <dd className="col-span-2 text-cream">{selected.notableShow}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
