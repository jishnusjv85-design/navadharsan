import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

export type PublicTab =
  | 'home'
  | 'legacy'
  | 'songs'
  | 'gallery'
  | 'members'
  | 'book'
  | 'studio';

interface TopBarProps {
  activeTab: PublicTab;
  onNavigate: (tab: PublicTab) => void;
}

const NAV_ITEMS: { id: PublicTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'legacy', label: 'Legacy' },
  { id: 'songs', label: 'Songs' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'members', label: 'Members' },
  { id: 'book', label: 'Book' },
];

export function TopBar({ activeTab, onNavigate }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - doc.clientHeight;
        setProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [activeTab]);

  const handleSelect = (tab: PublicTab) => {
    onNavigate(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E1D8]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element display wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-lg font-semibold tracking-tight text-[#141311] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E]"
        >
          Cochin Navadharsan
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525049]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E] ${
                  isActive
                    ? 'text-[#141311]'
                    : 'text-[#525049] hover:text-[#141311]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#A67C2E] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('studio')}
            className={`px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67C2E] ${
              activeTab === 'studio'
                ? 'bg-[#A67C2E] text-white hover:bg-[#8C651F]'
                : 'bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26]'
            }`}
          >
            Troupe Studio
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-[#141311] border border-[#E5E1D8] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#E5E1D8] bg-[#FAF9F6] px-6 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`py-2.5 text-left text-sm font-medium border-b border-[#EFECE5] last:border-b-0 cursor-pointer ${
                activeTab === item.id ? 'text-[#A67C2E]' : 'text-[#141311]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}

      {/* GPU-composited scroll progress indicator */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#A67C2E] origin-left pointer-events-none"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  );
}
