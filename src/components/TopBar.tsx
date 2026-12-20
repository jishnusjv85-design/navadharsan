import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { gsap, prefersReducedMotion, setScrollLocked } from '../lib/motion';
import { Magnetic } from './fx/Magnetic';
import { SafeImage } from './SafeImage';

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

export const NAV_ITEMS: { id: PublicTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'legacy', label: 'Legacy' },
  { id: 'songs', label: 'Songs' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'members', label: 'Artists' },
  { id: 'book', label: 'Book' },
];

/** Text that rolls up to a duplicate of itself on hover. */
function RollText({ children }: { children: string }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <span className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-y-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0 text-gold"
      >
        {children}
      </span>
    </span>
  );
}

export function TopBar({ activeTab, onNavigate }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const firstOpen = useRef(true);

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
        }
        setScrolled(y > 40);
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 160);
          lastY = y;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Full-screen menu choreography
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    if (firstOpen.current && !menuOpen) {
      firstOpen.current = false;
      gsap.set(el, { autoAlpha: 0 });
      return;
    }
    setScrollLocked(menuOpen);
    const reduced = prefersReducedMotion();
    if (menuOpen) {
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(
        el,
        { clipPath: 'circle(0% at calc(100% - 44px) 36px)' },
        { clipPath: 'circle(150% at calc(100% - 44px) 36px)', duration: reduced ? 0 : 1, ease: 'expo.inOut' },
      );
      gsap.fromTo(
        el.querySelectorAll('[data-menu-item]'),
        { yPercent: 120 },
        { yPercent: 0, duration: reduced ? 0 : 1, stagger: 0.06, delay: reduced ? 0 : 0.35, ease: 'expo.out' },
      );
    } else {
      gsap.to(el, {
        clipPath: 'circle(0% at calc(100% - 44px) 36px)',
        duration: reduced ? 0 : 0.8,
        ease: 'expo.inOut',
        onComplete: () => {
          gsap.set(el, { autoAlpha: 0 });
        },
      });
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleSelect = (tab: PublicTab) => {
    setMenuOpen(false);
    onNavigate(tab);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-[transform,background-color,backdrop-filter] duration-700 ease-[var(--ease-out-expo)] ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${scrolled && !menuOpen ? 'bg-ink/70 backdrop-blur-xl' : 'bg-transparent'}`}
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="group flex items-center gap-3 shrink-0 cursor-pointer"
            aria-label="Cochin Navadharsan home"
          >
            <span className="w-9 h-9 rounded-full overflow-hidden ring-1 ring-cream/15 transition-transform duration-700 group-hover:rotate-[360deg]">
              <SafeImage src={TROUPE_INFO.brandEmblem} alt="" className="w-full h-full object-cover" fallbackTitle="CN" />
            </span>
            <span className="leading-none text-left">
              <span className="block font-display font-bold tracking-tight text-[15px] text-cream">
                Cochin Navadharsan
              </span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-mute mt-1">
                Est. {TROUPE_INFO.established} · Kochi
              </span>
            </span>
          </button>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 rounded-full border border-cream/10 bg-ink/40 backdrop-blur-md px-2 py-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative px-4 py-2 rounded-full text-[13px] font-medium cursor-pointer transition-colors duration-500 ${
                    isActive ? 'bg-cream text-ink' : 'text-cream/80'
                  }`}
                >
                  {isActive ? item.label : <RollText>{item.label}</RollText>}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('studio')}
              className={`hidden md:inline-flex font-mono text-[11px] uppercase tracking-[0.16em] link-draw cursor-pointer ${
                activeTab === 'studio' ? 'text-gold' : 'text-mute hover:text-cream'
              }`}
            >
              Studio
            </button>
            <span className="hidden sm:block">
              <Magnetic strength={0.25}>
                <button type="button" onClick={() => handleSelect('book')} className="btn btn-primary !py-3 !px-5 !text-[13px]">
                  Book a show
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </Magnetic>
            </span>
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden relative w-11 h-11 rounded-full border border-cream/20 flex flex-col items-center justify-center gap-[5px] cursor-pointer z-[60]"
            >
              <span
                className={`block h-[1.5px] w-5 bg-cream transition-transform duration-500 ${menuOpen ? 'translate-y-[3.25px] rotate-45' : ''}`}
              />
              <span
                className={`block h-[1.5px] w-5 bg-cream transition-transform duration-500 ${menuOpen ? '-translate-y-[3.25px] -rotate-45' : ''}`}
              />
            </button>
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0 h-px bg-cream/5" aria-hidden="true">
          <div
            ref={progressRef}
            className="h-full origin-left bg-gradient-to-r from-gold via-ember to-rose"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[45] bg-ink lg:hidden flex flex-col justify-between pt-28 pb-10 px-6 sm:px-10"
        aria-hidden={!menuOpen}
        style={{ visibility: 'hidden' }}
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {[...NAV_ITEMS, { id: 'studio' as PublicTab, label: 'Studio' }].map((item, i) => (
            <div key={item.id} className="overflow-hidden border-b border-cream/10">
              <button
                data-menu-item
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-baseline justify-between py-3 text-left cursor-pointer ${
                  activeTab === item.id ? 'text-gold' : 'text-cream'
                }`}
              >
                <span className="font-display font-bold tracking-tight text-[clamp(2.2rem,9vw,3.6rem)] leading-none">
                  {item.label}
                </span>
                <span className="font-mono text-xs text-mute">0{i + 1}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="overflow-hidden">
          <div data-menu-item className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-mute">
            <a href={`tel:${TROUPE_INFO.primaryPhoneRaw}`} tabIndex={menuOpen ? 0 : -1} className="hover:text-cream">
              {TROUPE_INFO.phones[0]}
            </a>
            <a href={TROUPE_INFO.whatsappUrl} target="_blank" rel="noreferrer" tabIndex={menuOpen ? 0 : -1} className="hover:text-cream">
              WhatsApp ↗
            </a>
            <a href={TROUPE_INFO.socials.instagram} target="_blank" rel="noreferrer" tabIndex={menuOpen ? 0 : -1} className="hover:text-cream">
              Instagram ↗
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
