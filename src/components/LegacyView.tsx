import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { LEGACY_TIMELINE, TROUPE_INFO } from '../data/troupeSeed';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import type { PublicTab } from './TopBar';

interface LegacyViewProps {
  onNavigate: (tab: PublicTab) => void;
  onRequestBooking: () => void;
}

const HERITAGE_PILLARS = [
  {
    index: '01',
    title: 'Cinema-Grade Live Orchestration',
    description:
      'Every ganamela set is arranged in-house with dual Korg keyboards, live violins, acoustic and electric guitars, and multi-layered percussion to honor the original Malayalam, Tamil, and Hindi film scores.',
  },
  {
    index: '02',
    title: 'Fusion & Instrumental Showcases',
    description:
      'Introduced in 2013, the fusion unit blends classical ragas with tenor saxophone, violin duels, mimics music, and theatrical water-drum openings tailored for corporate galas and stage inaugurations.',
  },
  {
    index: '03',
    title: 'Playback & Reality-TV Collaborations',
    description:
      'From resident stage vocalists to featured guest singers such as K. S. Harishankar, Joby John, Vipin Xavier, and Durga Viswanath, the troupe anchors mega-show lineups shared widely on YouTube and Facebook.',
  },
  {
    index: '04',
    title: 'Traditional Kerala Art Forms',
    description:
      'Beyond modern concert music, Cochin Navadharsan preserves regional cultural heritage by presenting Kathakali, Kerala Nadanam, Kalaripayattu, and Nadanpattu folk medleys.',
  },
];

export function LegacyView({ onNavigate, onRequestBooking }: LegacyViewProps) {
  return (
    <div className="bg-[#FAF9F6]">
      {/* Dedicated Legacy Editorial Header */}
      <section className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20 border-b border-[#E5E1D8]">
        <ScrollReveal className="flex flex-col md:flex-row md:items-center gap-8 justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
              Our Legacy · Since {TROUPE_INFO.established}
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-balance text-[#141311]">
              More than fifteen years of Kerala’s live stage tradition
            </h1>
            <p className="text-base text-[#525049] leading-relaxed mt-5 max-w-2xl">
              Born in Vennala, Ernakulam, {TROUPE_INFO.name} ({TROUPE_INFO.altSpelling})
              grew from a tight circle of Kochi orchestra musicians into a full-scale
              ganamela, fusion band, and celebrity event troupe performing across Kerala
              and South India.
            </p>
          </div>
          <div className="w-24 h-24 shrink-0 overflow-hidden border border-[#E5E1D8] bg-white">
            <SafeImage
              src={TROUPE_INFO.brandEmblem}
              alt="Cochin Navadarshan official emblem"
              className="w-full h-full object-cover"
              fallbackTitle="CN"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={120} className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-[#EFECE5]">
          <div>
            <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
              2009
            </p>
            <p className="text-xs text-[#6B675E] mt-1">Founded in Kochi</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
              15+ yrs
            </p>
            <p className="text-xs text-[#6B675E] mt-1">Continuous live seasons</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
              Vennala
            </p>
            <p className="text-xs text-[#6B675E] mt-1">Primary rehearsal studio</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
              Maradu
            </p>
            <p className="text-xs text-[#6B675E] mt-1">Event management office</p>
          </div>
        </ScrollReveal>
      </section>

      {/* Leadership Spotlight with Authentic Full-Stage Photograph */}
      <section className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <ScrollReveal className="lg:col-span-6 flex">
            <div className="w-full aspect-[16/10] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-[#141311] border border-[#E5E1D8]">
              <SafeImage
                src={TROUPE_INFO.leaderPortrait}
                alt="Cochin Navadarshan Ganamela 2019 full live stage"
                className="w-full h-full object-cover"
                fallbackTitle={TROUPE_INFO.leader}
                fallbackSubtitle="Founder & Music Director"
              />
            </div>
          </ScrollReveal>
          <ScrollReveal delay={100} className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
              Leadership &amp; Direction
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#141311]">
              {TROUPE_INFO.leader}
            </h2>
            <p className="text-sm font-medium text-[#525049] mt-1">
              Founder, Music Director &amp; Chief Organizer
            </p>
            <p className="text-base text-[#525049] leading-relaxed mt-6 max-w-2xl">
              As a music director working in the Malayalam and Tamil film industries,
              Manoj Navadarshan shaped Cochin Navadharsan around disciplined studio
              rehearsals and versatile live arrangements. Under his direction, the troupe
              coordinates full orchestra nights, playback celebrity shows, dance
              collaborations, and bespoke wedding ensembles across Ernakulam and
              neighboring districts.
            </p>
            <div className="flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-[#E5E1D8]">
              <button
                type="button"
                onClick={() => onNavigate('members')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141311] hover:text-[#A67C2E] transition-colors cursor-pointer"
              >
                Explore Member Directory
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={TROUPE_INFO.socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A67C2E] hover:text-[#141311] transition-colors"
              >
                Watch Live Archive on YouTube
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Chronological Legacy Timeline */}
      <section className="bg-[#F3F1EC] border-y border-[#E5E1D8]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <ScrollReveal className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
              Milestones
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-balance text-[#141311]">
              From local Ernakulam stages to full-scale mega shows
            </h2>
          </ScrollReveal>

          <div className="divide-y divide-[#DDD8CD] border-y border-[#DDD8CD]">
            {LEGACY_TIMELINE.map((item, idx) => (
              <ScrollReveal key={item.year} delay={idx * 70}>
                <div className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8">
                  <div className="sm:col-span-3">
                    <p className="font-mono text-xl font-medium text-[#A67C2E] tabular-nums">
                      {item.year}
                    </p>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-display text-2xl font-semibold text-[#141311]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#525049] leading-relaxed mt-2 max-w-2xl">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Heritage Pillars */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <ScrollReveal className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
            Musical Identity
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#141311]">
            What defines the Navadharsan sound
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 border-t border-[#E5E1D8] pt-10">
          {HERITAGE_PILLARS.map((pillar, idx) => (
            <ScrollReveal key={pillar.index} delay={idx * 70} className="pb-8 border-b border-[#E5E1D8]">
              <p className="font-mono text-xs text-[#A67C2E] tabular-nums mb-2">
                {pillar.index}.
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#525049] leading-relaxed mt-3">
                {pillar.description}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Kochi Roots & Venues */}
      <section className="bg-[#141311] text-[#FAF9F6] border-t border-[#2A2824]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <ScrollReveal className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#C9A45C] mb-3">
              Rooted in Kochi
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-balance">
              Rehearsed in Vennala, managed from Maradu
            </h2>
            <p className="text-sm text-[#D6D2C8] leading-relaxed mt-4 max-w-lg">
              Visit our gallery archive to see recent festival nights, live concert
              recordings, and celebrity mega shows, or reserve the troupe for your
              upcoming celebration.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <button
                type="button"
                onClick={onRequestBooking}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#C9A45C] text-[#141311] hover:bg-[#D8B56E] transition-colors cursor-pointer"
              >
                Book the Troupe
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#FAF9F6] border border-[#3E3A33] hover:border-[#C9A45C] transition-colors cursor-pointer"
              >
                View Photo Gallery
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100} className="lg:col-span-6 space-y-6 border-t lg:border-t-0 lg:border-l border-[#2A2824] pt-8 lg:pt-0 lg:pl-10">
            {TROUPE_INFO.addresses.map((addr) => (
              <div key={addr.label} className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C9A45C] mt-1 shrink-0" />
                <div>
                  <p className="font-display text-xl font-semibold text-[#FAF9F6]">
                    {addr.label}
                  </p>
                  <p className="text-sm text-[#C8C3B8] mt-1 leading-relaxed">
                    {addr.line1}
                    <br />
                    {addr.line2}
                  </p>
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
