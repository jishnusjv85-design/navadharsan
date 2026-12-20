import { ExternalLink, Mail, Phone } from 'lucide-react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { SafeImage } from './SafeImage';
import type { PublicTab } from './TopBar';

export function Footer({ onNavigate }: { onNavigate: (tab: PublicTab) => void }) {
  return (
    <footer className="bg-[#141311] text-[#FAF9F6] border-t border-[#2A2824]">
      <div className="max-w-[1200px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 overflow-hidden border border-[#2A2824] shrink-0">
              <SafeImage
                src={TROUPE_INFO.brandEmblem}
                alt="Cochin Navadarshan emblem"
                className="w-full h-full object-cover"
                fallbackTitle="CN"
              />
            </div>
            <p className="font-display text-2xl font-semibold tracking-tight">
              {TROUPE_INFO.name}
            </p>
          </div>
          <p className="text-sm text-[#C8C3B8] mt-3 leading-relaxed max-w-sm">
            Orchestra, Ganamela Troupe &amp; Fusion Band based in Kochi, Kerala since{' '}
            {TROUPE_INFO.established}. Known locally as {TROUPE_INFO.altSpelling}, led by{' '}
            {TROUPE_INFO.leader}.
          </p>
          <p className="font-mono text-xs text-[#C9A45C] mt-5">
            {TROUPE_INFO.domain}
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="text-xs font-semibold tracking-wide text-[#C9A45C] mb-4">
            Explore
          </p>
          <ul className="space-y-2.5 text-sm text-[#D6D2C8]">
            {(['home', 'legacy', 'songs', 'gallery', 'members', 'book', 'studio'] as PublicTab[]).map(
              (tab) => (
                <li key={tab}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(tab);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors capitalize cursor-pointer"
                  >
                    {tab === 'home'
                      ? 'Home'
                      : tab === 'book'
                        ? 'Book the Troupe'
                        : tab === 'studio'
                          ? 'Troupe Studio'
                          : tab === 'songs'
                            ? 'Song Catalog'
                            : tab === 'gallery'
                              ? 'Photo Gallery'
                              : tab === 'members'
                                ? 'Member Directory'
                                : 'Legacy & Story'}
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <p className="text-xs font-semibold tracking-wide text-[#C9A45C]">
            Kochi Offices &amp; Booking Desk
          </p>
          <div className="space-y-3 text-sm text-[#D6D2C8]">
            {TROUPE_INFO.addresses.map((addr) => (
              <div key={addr.label}>
                <p className="font-medium text-white">{addr.label}</p>
                <p className="text-xs text-[#B5B0A4] leading-relaxed">
                  {addr.line1}, {addr.line2}
                </p>
              </div>
            ))}
          </div>
          <div className="pt-2 space-y-1.5 text-xs text-[#D6D2C8]">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span className="font-mono tabular-nums">
                {TROUPE_INFO.phones.slice(0, 2).join(' · ')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#C9A45C]" />
              <a
                href={`mailto:${TROUPE_INFO.email}`}
                className="hover:text-white transition-colors"
              >
                {TROUPE_INFO.email}
              </a>
            </div>
          </div>
          <div className="flex items-center gap-5 pt-2 text-xs text-[#C9A45C]">
            <a
              href={TROUPE_INFO.socials.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              YouTube <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={TROUPE_INFO.socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              Instagram <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={TROUPE_INFO.socials.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              Facebook <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#2A2824]">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#A39E93]">
          <p>
            © {new Date().getFullYear()} {TROUPE_INFO.name} ({TROUPE_INFO.altSpelling}), Kochi.
          </p>
          <p>Reserved for {TROUPE_INFO.domain}</p>
        </div>
      </div>
    </footer>
  );
}
