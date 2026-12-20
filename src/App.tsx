import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AuthProvider } from './components/AuthProvider';
import { BookEventView } from './components/BookEventView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Cursor } from './components/fx/Cursor';
import { Preloader } from './components/fx/Preloader';
import { SoundToggle } from './components/fx/SoundToggle';
import { StageLights } from './components/fx/StageLights';
import { GalleryView } from './components/GalleryView';
import { HomeView } from './components/HomeView';
import { LegacyView } from './components/LegacyView';
import { MemberDirectoryView } from './components/MemberDirectoryView';
import { SongCatalogView } from './components/SongCatalogView';
import { NAV_ITEMS, TopBar, type PublicTab } from './components/TopBar';
import { INITIAL_GALLERY, INITIAL_MEMBERS, INITIAL_SONGS, TROUPE_INFO } from './data/troupeSeed';
import {
  gsap,
  prefersReducedMotion,
  scrollToTop,
  ScrollTrigger,
  startSmoothScroll,
} from './lib/motion';
import { frame } from './lib/media';
import { fetchPublicGallery, fetchPublicMembers, fetchPublicSongs } from './lib/troupeService';
import type { GalleryPhotoRecord, MemberRecord, SongRecord } from './types/troupe';

// The admin studio pulls in heavy form panels; load it only when opened.
const StudioView = lazy(() =>
  import('./components/StudioView').then((m) => ({ default: m.StudioView })),
);

const TABS: PublicTab[] = ['home', 'legacy', 'songs', 'gallery', 'members', 'book', 'studio'];

const PAGE_TITLES: Record<PublicTab, string> = {
  home: 'Cochin Navadharsan — Ganamela, Orchestra & Fusion Band, Kochi',
  legacy: 'Our Legacy — Cochin Navadharsan',
  songs: 'Song Catalog — Cochin Navadharsan',
  gallery: 'Gallery — Cochin Navadharsan',
  members: 'Artists — Cochin Navadharsan',
  book: 'Book the Troupe — Cochin Navadharsan',
  studio: 'Troupe Studio — Cochin Navadharsan',
};

function tabFromHash(): PublicTab {
  const h = window.location.hash.replace(/^#\/?/, '') as PublicTab;
  return TABS.includes(h) ? h : 'home';
}

function labelFor(tab: PublicTab) {
  return NAV_ITEMS.find((n) => n.id === tab)?.label ?? (tab === 'studio' ? 'Studio' : 'Home');
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<PublicTab>(tabFromHash);
  const [songs, setSongs] = useState<SongRecord[]>(INITIAL_SONGS);
  const [gallery, setGallery] = useState<GalleryPhotoRecord[]>(INITIAL_GALLERY);
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [cloudHasSongs, setCloudHasSongs] = useState(false);
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<string>('');
  const [introDone, setIntroDone] = useState(false);
  const [curtainLabel, setCurtainLabel] = useState('');
  const curtainRef = useRef<HTMLDivElement>(null);
  const transitioning = useRef(false);

  const loadPublicShowcase = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [cloudSongs, cloudGallery, cloudMembers] = await Promise.all([
        fetchPublicSongs(),
        fetchPublicGallery(),
        fetchPublicMembers(),
      ]);
      if (cloudSongs.length > 0) {
        setSongs(cloudSongs);
        setCloudHasSongs(true);
      } else {
        setSongs(INITIAL_SONGS);
        setCloudHasSongs(false);
      }
      setGallery(cloudGallery.length > 0 ? cloudGallery : INITIAL_GALLERY);
      setMembers(cloudMembers.length > 0 ? cloudMembers : INITIAL_MEMBERS);
    } catch {
      // Keep bundled showcase cleanly visible if offline or rules still deploying
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicShowcase();
  }, [loadPublicShowcase]);

  useEffect(() => startSmoothScroll(), []);

  // Late layout shifts (web fonts swapping in, cloud data arriving, images
  // decoding) move every trigger point. Re-measure whenever the page height
  // settles at a new value.
  useEffect(() => {
    let timer = 0;
    let lastHeight = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    ro.observe(document.body);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[activeTab];
  }, [activeTab]);

  // After every page swap, let ScrollTrigger re-measure the new layout.
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [activeTab, songs, gallery, members]);

  /** Curtain-wipe page transition between tabs. */
  const navigate = useCallback(
    (tab: PublicTab, opts: { push?: boolean } = {}) => {
      const { push = true } = opts;
      if (push && window.location.hash !== `#/${tab}`) {
        window.history.pushState(null, '', tab === 'home' ? '#/' : `#/${tab}`);
      }
      const curtain = curtainRef.current;
      if (tab === activeTab) {
        scrollToTop();
        return;
      }
      if (!curtain || prefersReducedMotion() || transitioning.current) {
        setActiveTab(tab);
        scrollToTop(true);
        return;
      }
      transitioning.current = true;
      setCurtainLabel(labelFor(tab));
      gsap
        .timeline({
          onComplete: () => {
            transitioning.current = false;
          },
        })
        .set(curtain, { display: 'flex' })
        .fromTo(
          curtain.children,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.7, stagger: 0.06, ease: 'expo.inOut' },
        )
        .fromTo('[data-curtain-label]', { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, '-=0.3')
        .add(() => {
          setActiveTab(tab);
          scrollToTop(true);
        })
        .to('[data-curtain-label]', { yPercent: -100, duration: 0.45, ease: 'expo.in' }, '+=0.15')
        .to(curtain.children, { yPercent: -100, duration: 0.8, stagger: -0.06, ease: 'expo.inOut' }, '-=0.1')
        .set(curtain, { display: 'none' });
    },
    [activeTab],
  );

  useEffect(() => {
    const onPop = () => navigate(tabFromHash(), { push: false });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [navigate]);

  const handleRequestSong = (songTitle: string) => {
    setBookingPrefill(`Requested song from catalog: "${songTitle}"`);
    navigate('book');
  };

  const handleRequestBooking = () => navigate('book');

  return (
    <div className="grain min-h-screen flex flex-col bg-ink text-cream">
      <Preloader heroSrc={TROUPE_INFO.heroImage} onDone={() => setIntroDone(true)} />
      <Cursor />
      <SoundToggle src={TROUPE_INFO.backgroundMusic} />
      <TopBar activeTab={activeTab} onNavigate={navigate} />

      {/* Page-transition curtain */}
      <div ref={curtainRef} className="fixed inset-0 z-[110] hidden pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 bg-gold" />
        <div className="absolute inset-0 bg-ink-2 flex items-center justify-center">
          <div className="overflow-hidden">
            <p data-curtain-label className="font-display font-extrabold tracking-tight text-cream text-[clamp(3rem,10vw,9rem)] leading-none">
              {curtainLabel}
              <span className="text-gold">.</span>
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            songs={songs}
            gallery={gallery}
            introDone={introDone}
            onNavigate={navigate}
            onRequestBooking={handleRequestBooking}
          />
        )}
        {activeTab === 'legacy' && (
          <LegacyView onNavigate={navigate} onRequestBooking={handleRequestBooking} />
        )}
        {activeTab === 'songs' && (
          <SongCatalogView songs={songs} loading={loadingPublic} onRequestSongForEvent={handleRequestSong} />
        )}
        {activeTab === 'gallery' && <GalleryView photos={gallery} loading={loadingPublic} />}
        {activeTab === 'members' && <MemberDirectoryView members={members} loading={loadingPublic} />}
        {activeTab === 'book' && (
          <BookEventView prefillNotes={bookingPrefill} onClearPrefill={() => setBookingPrefill('')} />
        )}
        {activeTab === 'studio' && (
          <section className="relative overflow-hidden pt-32 pb-24 lg:pt-40 lg:pb-32 min-h-screen">
            {/* Backstage backdrop: a dimmed, blurred stage frame with the site's spotlights */}
            <div className="absolute inset-0" aria-hidden="true">
              <img
                src={frame('IpfW-liIrXo')}
                alt=""
                className="w-full h-full object-cover scale-105 blur-[3px] opacity-60"
              />
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,9,8,0.45),rgba(10,9,8,0.7)_50%,var(--color-ink))]" />
            </div>
            <StageLights intensity={0.7} />

            <div className="relative max-w-[1240px] mx-auto px-5 sm:px-8">
              <div className="mb-10 lg:mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="eyebrow mb-5">Troupe Studio · Backstage</p>
                  <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-cream text-[clamp(2.8rem,7vw,6rem)]">
                    Behind the curtain<span className="text-gold">.</span>
                  </h1>
                </div>
                <p className="max-w-sm text-sm text-cream/65 leading-relaxed">
                  Bookings, rehearsals, the song catalog, gallery and artist profiles, all managed in one place.
                </p>
              </div>

              <div>
                <Suspense fallback={<div className="min-h-[50vh]" />}>
                  <StudioView
                    songs={songs}
                    gallery={gallery}
                    members={members}
                    cloudHasSongs={cloudHasSongs}
                    onRefreshPublic={loadPublicShowcase}
                  />
                </Suspense>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
