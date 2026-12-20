import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './components/AuthProvider';
import { BookEventView } from './components/BookEventView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GalleryView } from './components/GalleryView';
import { HomeView } from './components/HomeView';
import { LegacyView } from './components/LegacyView';
import { MemberDirectoryView } from './components/MemberDirectoryView';
import { SongCatalogView } from './components/SongCatalogView';
import { StudioView } from './components/StudioView';
import { TopBar, type PublicTab } from './components/TopBar';
import { INITIAL_GALLERY, INITIAL_MEMBERS, INITIAL_SONGS } from './data/troupeSeed';
import {
  fetchPublicGallery,
  fetchPublicMembers,
  fetchPublicSongs,
} from './lib/troupeService';
import type {
  GalleryPhotoRecord,
  MemberRecord,
  SongRecord,
} from './types/troupe';

function AppContent() {
  const [activeTab, setActiveTab] = useState<PublicTab>('home');
  const [songs, setSongs] = useState<SongRecord[]>(INITIAL_SONGS);
  const [gallery, setGallery] = useState<GalleryPhotoRecord[]>(INITIAL_GALLERY);
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [cloudHasSongs, setCloudHasSongs] = useState(false);
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<string>('');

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

  const handleRequestSong = (songTitle: string) => {
    setBookingPrefill(`Requested song from catalog: "${songTitle}"`);
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequestBooking = () => {
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141311]">
      <TopBar activeTab={activeTab} onNavigate={setActiveTab} />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            songs={songs}
            gallery={gallery}
            onNavigate={setActiveTab}
            onRequestBooking={handleRequestBooking}
          />
        )}
        {activeTab === 'legacy' && (
          <LegacyView
            onNavigate={setActiveTab}
            onRequestBooking={handleRequestBooking}
          />
        )}
        {activeTab === 'songs' && (
          <SongCatalogView
            songs={songs}
            loading={loadingPublic}
            onRequestSongForEvent={handleRequestSong}
          />
        )}
        {activeTab === 'gallery' && (
          <GalleryView photos={gallery} loading={loadingPublic} />
        )}
        {activeTab === 'members' && (
          <MemberDirectoryView members={members} loading={loadingPublic} />
        )}
        {activeTab === 'book' && (
          <BookEventView
            prefillNotes={bookingPrefill}
            onClearPrefill={() => setBookingPrefill('')}
          />
        )}
        {activeTab === 'studio' && (
          <StudioView
            songs={songs}
            gallery={gallery}
            members={members}
            cloudHasSongs={cloudHasSongs}
            onRefreshPublic={loadPublicShowcase}
          />
        )}
      </main>

      <Footer onNavigate={setActiveTab} />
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
