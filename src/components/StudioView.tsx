import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CloudUpload,
  ExternalLink,
  Image as ImageIcon,
  LogOut,
  Music,
  Settings,
  Users,
} from 'lucide-react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import {
  fetchBookings,
  fetchRehearsals,
  seedInitialCatalogToCloud,
} from '../lib/troupeService';
import type {
  BookingRecord,
  GalleryPhotoRecord,
  MemberRecord,
  RehearsalRecord,
  SongRecord,
} from '../types/troupe';
import { useAuth } from './AuthProvider';
import { StudioBookingsPanel } from './StudioBookingsPanel';
import { StudioRehearsalsPanel } from './StudioRehearsalsPanel';
import {
  StudioGalleryManager,
  StudioMembersManager,
  StudioSongsManager,
} from './StudioArchivePanels';

type StudioSection =
  | 'bookings'
  | 'rehearsals'
  | 'songs'
  | 'gallery'
  | 'members'
  | 'domain';

interface StudioViewProps {
  songs: SongRecord[];
  gallery: GalleryPhotoRecord[];
  members: MemberRecord[];
  cloudHasSongs: boolean;
  onRefreshPublic: () => Promise<void>;
}

export function StudioView({
  songs,
  gallery,
  members,
  cloudHasSongs,
  onRefreshPublic,
}: StudioViewProps) {
  const { user, authReady, isAdmin, signingIn, authError, login, logout } = useAuth();
  const [section, setSection] = useState<StudioSection>('bookings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [rehearsals, setRehearsals] = useState<RehearsalRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const loadWorkspace = useCallback(async () => {
    if (!user || !authReady) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const nextBookings = await fetchBookings(isAdmin, user.uid);
      setBookings(nextBookings);
      if (isAdmin) {
        const nextRehearsals = await fetchRehearsals();
        setRehearsals(nextRehearsals);
      } else {
        setRehearsals([]);
      }
    } catch (err) {
      setDataError(formatFriendlyFirestoreError(err));
    } finally {
      setLoadingData(false);
    }
  }, [user, authReady, isAdmin]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const handleSeedCloud = async () => {
    setSeeding(true);
    setSeedMessage(null);
    setDataError(null);
    try {
      const counts = await seedInitialCatalogToCloud();
      setSeedMessage(
        `Saved ${counts.songs} songs, ${counts.gallery} gallery frames, and ${counts.members} member entries to cloud storage.`,
      );
      await onRefreshPublic();
    } catch (err) {
      setDataError(formatFriendlyFirestoreError(err));
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="py-24 text-center font-mono text-xs uppercase tracking-[0.18em] text-mute">
        Checking session…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative max-w-xl mx-auto rounded-3xl border border-cream/12 bg-ink-2/80 backdrop-blur-xl p-8 sm:p-12 text-center overflow-hidden shadow-2xl shadow-black/60">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-gold/15 blur-3xl"
        />
        <div className="relative">
          <img
            src={TROUPE_INFO.brandEmblem}
            alt=""
            className="mx-auto w-16 h-16 rounded-full ring-1 ring-gold/40 object-cover"
          />
          <h2 className="mt-7 font-display text-3xl sm:text-4xl font-bold tracking-tight text-cream">
            Sign in to the studio
          </h2>
          <p className="text-sm text-cream/65 leading-relaxed mt-4">
            Administrators manage event bookings, rehearsal schedules, the song catalog, gallery
            photos and member profiles. Clients can also sign in to check their own submitted
            inquiries.
          </p>
          {authError && (
            <div role="alert" className="mt-6 p-4 rounded-xl border border-rose/40 bg-rose/10 text-xs text-[#ff9fbf]">
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void login()}
            className="btn btn-primary mt-8 w-full justify-center disabled:opacity-60"
          >
            {signingIn ? 'Opening Google Sign-In…' : 'Continue with Google'}
          </button>
        </div>
      </div>
    );
  }

  const allNavItems: {
    id: StudioSection;
    label: string;
    icon: typeof Calendar;
    adminOnly?: boolean;
  }[] = [
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'rehearsals', label: 'Rehearsals', icon: CalendarClock, adminOnly: true },
    { id: 'songs', label: 'Songs', icon: Music, adminOnly: true },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon, adminOnly: true },
    { id: 'members', label: 'Members', icon: Users, adminOnly: true },
    { id: 'domain', label: 'Domain & Links', icon: Settings },
  ];
  const navItems = allNavItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    // The admin console keeps its light, data-dense surface for long working sessions
    <div className="studio-surface rounded-3xl overflow-hidden ring-1 ring-cream/10 shadow-2xl shadow-black/60 px-6 py-10 lg:px-10 lg:py-14">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0 space-y-6">
          <div className="pb-5 border-b border-[#E5E1D8]">
            <p className="text-xs font-medium text-[#A67C2E]">
              {isAdmin ? 'Troupe Administrator' : 'Client Account'}
            </p>
            <p className="font-medium text-sm text-[#141311] mt-1 truncate">
              {user.displayName || user.email}
            </p>
            <p className="text-xs text-[#6B675E] truncate">{user.email}</p>
          </div>

          <nav aria-label="Studio navigation" className="flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#141311] text-[#FAF9F6]'
                      : 'text-[#525049] hover:bg-[#F3F1EC] hover:text-[#141311]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#6B675E] hover:text-[#141311] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Quick Summary Strip for Admins */}
          {isAdmin && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-[#E5E1D8]">
              <div>
                <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
                  {bookings.filter((b) => b.status === 'inquiry').length}
                </p>
                <p className="text-xs text-[#6B675E]">Open Inquiries</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
                  {bookings.filter((b) => b.status === 'confirmed').length}
                </p>
                <p className="text-xs text-[#6B675E]">Confirmed Shows</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
                  {rehearsals.filter((r) => r.status === 'scheduled').length}
                </p>
                <p className="text-xs text-[#6B675E]">Upcoming Rehearsals</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-medium text-[#141311] tabular-nums">
                  {songs.length}
                </p>
                <p className="text-xs text-[#6B675E]">Catalog Songs</p>
              </div>
            </div>
          )}

          {dataError && (
            <div className="p-3.5 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
              {dataError}
            </div>
          )}

          {seedMessage && (
            <div className="p-3.5 border border-[#1F6F4A]/40 bg-[#1F6F4A]/5 text-xs text-[#1F6F4A]">
              {seedMessage}
            </div>
          )}

          {isAdmin && !cloudHasSongs && (
            <div className="p-5 bg-[#F3F1EC] border border-[#E5E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#141311]">
                  Seed starter archive to cloud database
                </p>
                <p className="text-xs text-[#525049] mt-0.5">
                  Copy the initial 10 songs, 15 original stage photos, and 9 member
                  entries into Firestore so you can edit or delete them directly.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleSeedCloud()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer whitespace-nowrap shrink-0"
              >
                <CloudUpload className="w-4 h-4" />
                {seeding ? 'Syncing…' : 'Seed Archive'}
              </button>
            </div>
          )}

          {section === 'bookings' && (
            <StudioBookingsPanel
              bookings={bookings}
              isAdmin={isAdmin}
              loading={loadingData}
              onRefresh={loadWorkspace}
            />
          )}

          {section === 'rehearsals' && isAdmin && (
            <StudioRehearsalsPanel
              rehearsals={rehearsals}
              bookings={bookings}
              songs={songs}
              members={members}
              loading={loadingData}
              onRefresh={loadWorkspace}
            />
          )}

          {section === 'songs' && isAdmin && (
            <StudioSongsManager songs={songs} onRefresh={onRefreshPublic} />
          )}

          {section === 'gallery' && isAdmin && (
            <StudioGalleryManager photos={gallery} onRefresh={onRefreshPublic} />
          )}

          {section === 'members' && isAdmin && (
            <StudioMembersManager members={members} onRefresh={onRefreshPublic} />
          )}

          {section === 'domain' && (
            <div className="bg-white border border-[#E5E1D8] p-7 space-y-5">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#141311]">
                  Domain &amp; Connected Channels
                </h2>
                <p className="text-sm text-[#525049] mt-1">
                  Once you purchase <span className="font-mono">{TROUPE_INFO.domain}</span>,
                  point your DNS A/CNAME records to your published app host.
                </p>
              </div>

              <div className="border-t border-[#EFECE5] pt-5 space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[#6B675E]">Planned Domain</span>
                  <span className="font-mono text-[#141311]">{TROUPE_INFO.domain}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[#6B675E]">Booking Email</span>
                  <span className="font-mono text-[#141311]">{TROUPE_INFO.email}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[#6B675E]">YouTube Channel</span>
                  <a href={TROUPE_INFO.socials.youtube} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#A67C2E] hover:text-[#141311]">
                    Open YouTube <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[#6B675E]">Instagram</span>
                  <a href={TROUPE_INFO.socials.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#A67C2E] hover:text-[#141311]">
                    @cochinnavadarshan <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="text-[#6B675E]">Facebook</span>
                  <a href={TROUPE_INFO.socials.facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#A67C2E] hover:text-[#141311]">
                    fb.com/cochinnavadarshan <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
