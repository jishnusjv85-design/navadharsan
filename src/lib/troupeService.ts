import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  makeSafeDocId,
  VALIDATION_LIMITS,
  type BookingEventType,
  type BookingRecord,
  type BookingStatus,
  type GalleryCategory,
  type GalleryPhotoRecord,
  type MemberRecord,
  type MemberSection,
  type PerformanceFormat,
  type RehearsalFocus,
  type RehearsalRecord,
  type RehearsalStatus,
  type SongCategory,
  type SongLanguage,
  type SongRecord,
} from '../types/troupe';
import { INITIAL_GALLERY, INITIAL_MEMBERS, INITIAL_SONGS } from '../data/troupeSeed';

function clamp(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function sanitizeUrl(val: string): string {
  const trimmed = val.trim().slice(0, VALIDATION_LIMITS.urlMax);
  if (!trimmed) return '';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/images/')
  ) {
    return trimmed;
  }
  return '';
}

// ---------- Public Reads ----------
export async function fetchPublicSongs(): Promise<SongRecord[]> {
  try {
    const q = query(collection(db, 'songs'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<SongRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'songs');
  }
}

export async function fetchPublicGallery(): Promise<GalleryPhotoRecord[]> {
  try {
    const q = query(collection(db, 'gallery'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<GalleryPhotoRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }
}

export async function fetchPublicMembers(): Promise<MemberRecord[]> {
  try {
    const q = query(collection(db, 'members'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<MemberRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'members');
  }
}

// ---------- Bookings ----------
export interface BookingInput {
  eventName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  eventType: BookingEventType;
  format: PerformanceFormat;
  eventDate: string;
  eventTime: string;
  venue: string;
  city: string;
  expectedAudience: number;
  budgetEstimate?: string;
  notes: string;
  status?: BookingStatus;
  adminNotes?: string;
}

export async function submitBooking(input: BookingInput, asAdmin = false): Promise<string> {
  const id = makeSafeDocId('bk');
  const currentUser = auth.currentUser;
  const ownerId = currentUser?.uid && currentUser.emailVerified ? currentUser.uid : 'public';
  const payload = {
    eventName: clamp(input.eventName, VALIDATION_LIMITS.titleMax),
    clientName: clamp(input.clientName, VALIDATION_LIMITS.nameMax),
    clientEmail: clamp(input.clientEmail, VALIDATION_LIMITS.emailMax),
    clientPhone: clamp(input.clientPhone, VALIDATION_LIMITS.phoneMax),
    eventType: input.eventType,
    format: input.format,
    eventDate: clamp(input.eventDate, 10),
    eventTime: clamp(input.eventTime, 40),
    venue: clamp(input.venue, VALIDATION_LIMITS.venueMax),
    city: clamp(input.city, VALIDATION_LIMITS.cityMax),
    expectedAudience: Math.min(500000, Math.max(1, Math.round(Number(input.expectedAudience) || 100))),
    status: asAdmin && input.status ? input.status : ('inquiry' as BookingStatus),
    budgetEstimate: clamp(input.budgetEstimate ?? '', 60),
    notes: clamp(input.notes, VALIDATION_LIMITS.notesMax),
    adminNotes: asAdmin ? clamp(input.adminNotes ?? '', VALIDATION_LIMITS.notesMax) : '',
    ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'bookings', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `bookings/${id}`);
  }
}

export async function fetchBookings(isAdminUser: boolean, uid?: string): Promise<BookingRecord[]> {
  try {
    const q = isAdminUser
      ? query(collection(db, 'bookings'), orderBy('eventDate', 'asc'), limit(100))
      : query(
          collection(db, 'bookings'),
          where('ownerId', '==', uid || ''),
          limit(50),
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<BookingRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bookings');
  }
}

export async function updateBookingAdmin(
  id: string,
  updates: Partial<{
    eventName: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    eventType: BookingEventType;
    format: PerformanceFormat;
    eventDate: string;
    eventTime: string;
    venue: string;
    city: string;
    expectedAudience: number;
    status: BookingStatus;
    budgetEstimate: string;
    notes: string;
    adminNotes: string;
  }>,
): Promise<void> {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.eventName !== undefined) payload.eventName = clamp(updates.eventName, VALIDATION_LIMITS.titleMax);
  if (updates.clientName !== undefined) payload.clientName = clamp(updates.clientName, VALIDATION_LIMITS.nameMax);
  if (updates.clientEmail !== undefined) payload.clientEmail = clamp(updates.clientEmail, VALIDATION_LIMITS.emailMax);
  if (updates.clientPhone !== undefined) payload.clientPhone = clamp(updates.clientPhone, VALIDATION_LIMITS.phoneMax);
  if (updates.eventType !== undefined) payload.eventType = updates.eventType;
  if (updates.format !== undefined) payload.format = updates.format;
  if (updates.eventDate !== undefined) payload.eventDate = clamp(updates.eventDate, 10);
  if (updates.eventTime !== undefined) payload.eventTime = clamp(updates.eventTime, 40);
  if (updates.venue !== undefined) payload.venue = clamp(updates.venue, VALIDATION_LIMITS.venueMax);
  if (updates.city !== undefined) payload.city = clamp(updates.city, VALIDATION_LIMITS.cityMax);
  if (updates.expectedAudience !== undefined) {
    payload.expectedAudience = Math.min(500000, Math.max(1, Math.round(updates.expectedAudience)));
  }
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.budgetEstimate !== undefined) payload.budgetEstimate = clamp(updates.budgetEstimate, 60);
  if (updates.notes !== undefined) payload.notes = clamp(updates.notes, VALIDATION_LIMITS.notesMax);
  if (updates.adminNotes !== undefined) payload.adminNotes = clamp(updates.adminNotes, VALIDATION_LIMITS.notesMax);

  try {
    await updateDoc(doc(db, 'bookings', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
  }
}

// ---------- Rehearsals (Admin Only) ----------
export interface RehearsalInput {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  focus: RehearsalFocus;
  status: RehearsalStatus;
  bookingRef: string;
  songIds: string[];
  assignedMembers: string[];
  notes: string;
}

export async function fetchRehearsals(): Promise<RehearsalRecord[]> {
  try {
    const q = query(collection(db, 'rehearsals'), orderBy('date', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<RehearsalRecord, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'rehearsals');
  }
}

export async function saveRehearsal(input: RehearsalInput, existingId?: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const id = existingId || makeSafeDocId('reh');
  const songIds = input.songIds
    .map((s) => clamp(s, 140))
    .filter(Boolean)
    .slice(0, VALIDATION_LIMITS.songIdsMax);
  const assignedMembers = input.assignedMembers
    .map((m) => clamp(m, 140))
    .filter(Boolean)
    .slice(0, VALIDATION_LIMITS.assignedMembersMax);

  try {
    if (existingId) {
      await updateDoc(doc(db, 'rehearsals', id), {
        title: clamp(input.title, VALIDATION_LIMITS.titleMax),
        date: clamp(input.date, 10),
        startTime: clamp(input.startTime, 20),
        endTime: clamp(input.endTime, 20),
        location: clamp(input.location, 160),
        focus: input.focus,
        status: input.status,
        bookingRef: clamp(input.bookingRef, 128),
        songIds,
        assignedMembers,
        notes: clamp(input.notes, VALIDATION_LIMITS.rehearsalNotesMax),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'rehearsals', id), {
        title: clamp(input.title, VALIDATION_LIMITS.titleMax),
        date: clamp(input.date, 10),
        startTime: clamp(input.startTime, 20),
        endTime: clamp(input.endTime, 20),
        location: clamp(input.location, 160),
        focus: input.focus,
        status: input.status,
        bookingRef: clamp(input.bookingRef, 128),
        songIds,
        assignedMembers,
        notes: clamp(input.notes, VALIDATION_LIMITS.rehearsalNotesMax),
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      `rehearsals/${id}`,
    );
  }
}

export async function deleteRehearsal(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'rehearsals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rehearsals/${id}`);
  }
}

// ---------- Songs (Admin Write, Public Read) ----------
export interface SongInput {
  title: string;
  movieOrAlbum: string;
  originalSinger: string;
  language: SongLanguage;
  category: SongCategory;
  tempo: string;
  musicalKey: string;
  duration: string;
  youtubeUrl: string;
  notes: string;
  featured: boolean;
}

export async function saveSong(input: SongInput, existingId?: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const id = existingId || makeSafeDocId('song');
  const shared = {
    title: clamp(input.title, VALIDATION_LIMITS.titleMax),
    movieOrAlbum: clamp(input.movieOrAlbum, 140),
    originalSinger: clamp(input.originalSinger, 120),
    language: input.language,
    category: input.category,
    tempo: clamp(input.tempo, 40),
    musicalKey: clamp(input.musicalKey, 24),
    duration: clamp(input.duration, 20),
    youtubeUrl: sanitizeUrl(input.youtubeUrl),
    notes: clamp(input.notes, 500),
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId && !existingId.startsWith('local-')) {
      await updateDoc(doc(db, 'songs', id), shared);
    } else {
      await setDoc(doc(db, 'songs', id), {
        ...shared,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `songs/${id}`);
  }
}

export async function deleteSong(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'songs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `songs/${id}`);
  }
}

// ---------- Gallery (Admin Write, Public Read) ----------
export interface GalleryInput {
  title: string;
  caption: string;
  category: GalleryCategory;
  year: string;
  location: string;
  imageUrl: string;
  credit: string;
  featured: boolean;
}

export async function saveGalleryPhoto(input: GalleryInput, existingId?: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const id = existingId || makeSafeDocId('gal');
  const shared = {
    title: clamp(input.title, VALIDATION_LIMITS.titleMax),
    caption: clamp(input.caption, 400),
    category: input.category,
    year: clamp(input.year, 10),
    location: clamp(input.location, 120),
    imageUrl: sanitizeUrl(input.imageUrl),
    credit: clamp(input.credit, 120),
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'gallery', id), shared);
    } else {
      await setDoc(doc(db, 'gallery', id), {
        ...shared,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `gallery/${id}`);
  }
}

export async function deleteGalleryPhoto(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

// ---------- Members (Admin Write, Public Read) ----------
export interface MemberInput {
  name: string;
  role: string;
  section: MemberSection;
  instruments: string;
  yearsActive: string;
  bio: string;
  notableShow: string;
  photoUrl: string;
  isLead: boolean;
}

export async function saveMember(input: MemberInput, existingId?: string): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');
  const id = existingId || makeSafeDocId('mem');
  const shared = {
    name: clamp(input.name, VALIDATION_LIMITS.nameMax),
    role: clamp(input.role, 120),
    section: input.section,
    instruments: clamp(input.instruments, 160),
    yearsActive: clamp(input.yearsActive, 40),
    bio: clamp(input.bio, 600),
    notableShow: clamp(input.notableShow, 200),
    photoUrl: sanitizeUrl(input.photoUrl),
    isLead: Boolean(input.isLead),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'members', id), shared);
    } else {
      await setDoc(doc(db, 'members', id), {
        ...shared,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, `members/${id}`);
  }
}

export async function deleteMember(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'members', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `members/${id}`);
  }
}

// ---------- Explicit One-Click Cloud Seed (<= 9 docs per collection) ----------
export async function seedInitialCatalogToCloud(): Promise<{
  songs: number;
  gallery: number;
  members: number;
}> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sign in required.');

  try {
    const batch = writeBatch(db);
    let songCount = 0;
    for (const s of INITIAL_SONGS) {
      batch.set(doc(db, 'songs', s.id), {
        title: s.title,
        movieOrAlbum: s.movieOrAlbum,
        originalSinger: s.originalSinger,
        language: s.language,
        category: s.category,
        tempo: s.tempo,
        musicalKey: s.musicalKey,
        duration: s.duration,
        youtubeUrl: s.youtubeUrl,
        notes: s.notes,
        featured: s.featured,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      songCount++;
    }
    let galleryCount = 0;
    for (const g of INITIAL_GALLERY) {
      batch.set(doc(db, 'gallery', g.id), {
        title: g.title,
        caption: g.caption,
        category: g.category,
        year: g.year,
        location: g.location,
        imageUrl: g.imageUrl,
        credit: g.credit,
        featured: g.featured,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      galleryCount++;
    }
    let memberCount = 0;
    for (const m of INITIAL_MEMBERS) {
      batch.set(doc(db, 'members', m.id), {
        name: m.name,
        role: m.role,
        section: m.section,
        instruments: m.instruments,
        yearsActive: m.yearsActive,
        bio: m.bio,
        notableShow: m.notableShow,
        photoUrl: m.photoUrl,
        isLead: m.isLead,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      memberCount++;
    }
    await batch.commit();
    return { songs: songCount, gallery: galleryCount, members: memberCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
