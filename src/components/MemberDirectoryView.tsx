import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { MemberRecord, MemberSection } from '../types/troupe';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';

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

export function MemberDirectoryView({ members, loading }: MemberDirectoryViewProps) {
  const [section, setSection] = useState<'All' | MemberSection>('All');
  const [selected, setSelected] = useState<MemberRecord | null>(null);

  const filtered = useMemo(() => {
    const base =
      section === 'All' ? members : members.filter((m) => m.section === section);
    return [...base].sort((a, b) => Number(b.isLead) - Number(a.isLead));
  }, [members, section]);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      <ScrollReveal className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
          Member Directory
        </p>
        <h1 className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-balance text-[#141311]">
          Leadership, vocalists, and ensemble sections
        </h1>
        <p className="text-base text-[#525049] leading-relaxed mt-4">
          Meet the musicians, playback collaborators, dance crew, and stage artists
          captured live on the Cochin Navadarshan stage.
        </p>
      </ScrollReveal>

      <div className="mt-10 pb-6 border-b border-[#E5E1D8] flex flex-wrap items-center gap-2">
        {SECTIONS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setSection(sec)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === sec
                ? 'bg-[#141311] text-[#FAF9F6]'
                : 'bg-[#F3F1EC] text-[#525049] hover:text-[#141311]'
            }`}
          >
            {sec}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-[#F3F1EC] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
          {filtered.map((member, idx) => (
            <ScrollReveal key={member.id} delay={(idx % 3) * 70}>
              <button
                type="button"
                onClick={() => setSelected(member)}
                className="group w-full h-full text-left bg-white border border-[#E5E1D8] hover:border-[#A67C2E] transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#181613] border-b border-[#E5E1D8]">
                  {member.photoUrl ? (
                    <SafeImage
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                      fallbackTitle={member.name}
                      fallbackSubtitle={member.section}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#23201B] via-[#191714] to-[#11100E] text-[#FAF9F6] p-6">
                      <span className="font-display text-4xl font-semibold text-[#C9A45C] tracking-tight">
                        {getInitials(member.name)}
                      </span>
                      <span className="text-xs text-[#C8C3B8] mt-2">{member.section}</span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#A67C2E] font-medium">
                      {member.section} · {member.yearsActive}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#141311] mt-1.5 group-hover:text-[#A67C2E] transition-colors">
                      {member.name}
                    </h2>
                    <p className="text-sm text-[#525049] mt-1">{member.role}</p>
                  </div>
                  <p className="text-xs text-[#726E65] mt-5 pt-4 border-t border-[#EFECE5]">
                    {member.instruments}
                  </p>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      )}

      {/* Member Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0C0A]/75 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-[#FAF9F6] border border-[#E5E1D8] max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 bg-[#181613] min-h-[240px]">
                {selected.photoUrl ? (
                  <SafeImage
                    src={selected.photoUrl}
                    alt={selected.name}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={selected.name}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#FAF9F6] p-6">
                    <span className="font-display text-5xl font-semibold text-[#C9A45C]">
                      {getInitials(selected.name)}
                    </span>
                    <span className="text-xs text-[#C8C3B8] mt-2">{selected.section}</span>
                  </div>
                )}
              </div>

              <div className="sm:col-span-7 p-7 relative">
                <button
                  type="button"
                  aria-label="Close profile"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center border border-[#E5E1D8] text-[#141311] hover:border-[#141311] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="text-xs font-medium text-[#A67C2E]">
                  {selected.section} · {selected.yearsActive}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#141311] mt-1 pr-8">
                  {selected.name}
                </h2>
                <p className="text-sm font-medium text-[#525049] mt-1">
                  {selected.role}
                </p>
                <p className="text-sm text-[#525049] leading-relaxed mt-5">
                  {selected.bio}
                </p>
                <div className="mt-5 pt-4 border-t border-[#E5E1D8] space-y-2 text-xs">
                  <div>
                    <span className="text-[#726E65]">Instruments: </span>
                    <span className="text-[#141311] font-medium">
                      {selected.instruments}
                    </span>
                  </div>
                  {selected.notableShow && (
                    <div>
                      <span className="text-[#726E65]">Highlights: </span>
                      <span className="text-[#141311] font-medium">
                        {selected.notableShow}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
