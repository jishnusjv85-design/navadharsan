import type { Timestamp } from 'firebase/firestore';

export type BookingEventType =
  | 'temple_festival'
  | 'church_feast'
  | 'wedding'
  | 'corporate'
  | 'mega_show'
  | 'private_event';

export type PerformanceFormat =
  | 'ganamela'
  | 'fusion_band'
  | 'celebrity_mega_show'
  | 'kerala_arts'
  | 'wedding_orchestra';

export type BookingStatus = 'inquiry' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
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
  budgetEstimate?: string;
  notes: string;
  adminNotes: string;
  ownerId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type RehearsalFocus =
  | 'full_orchestra'
  | 'vocals'
  | 'fusion_arrangement'
  | 'sound_check'
  | 'folk_medley';

export type RehearsalStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface RehearsalRecord {
  id: string;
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
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type SongLanguage = 'Malayalam' | 'Tamil' | 'Hindi' | 'Instrumental' | 'Folk';

export type SongCategory =
  | 'Melody'
  | 'Fast Beat'
  | 'Retro Classic'
  | 'Fusion'
  | 'Devotional & Folk'
  | 'Stage Finale';

export interface SongRecord {
  id: string;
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
  isBundled?: boolean;
  createdBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type GalleryCategory =
  | 'Ganamela'
  | 'Temple Festival'
  | 'Fusion'
  | 'Wedding'
  | 'Rehearsal'
  | 'Mega Show';

export interface GalleryPhotoRecord {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  year: string;
  location: string;
  imageUrl: string;
  credit: string;
  featured: boolean;
  isBundled?: boolean;
  createdBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type MemberSection =
  | 'Leadership'
  | 'Vocals'
  | 'Keys & Strings'
  | 'Percussion'
  | 'Fusion & Winds'
  | 'Sound & Stage';

export interface MemberRecord {
  id: string;
  name: string;
  role: string;
  section: MemberSection;
  instruments: string;
  yearsActive: string;
  bio: string;
  notableShow: string;
  photoUrl: string;
  isLead: boolean;
  isBundled?: boolean;
  createdBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const EVENT_TYPE_LABELS: Record<BookingEventType, string> = {
  temple_festival: 'Temple Festival (Utsavam)',
  church_feast: 'Church Feast (Perunnal)',
  wedding: 'Wedding & Reception',
  corporate: 'Corporate Event',
  mega_show: 'Celebrity Mega Show',
  private_event: 'Private Celebration',
};

export const FORMAT_LABELS: Record<PerformanceFormat, string> = {
  ganamela: 'Full Ganamela Orchestra',
  fusion_band: 'Instrumental Fusion Band',
  celebrity_mega_show: 'Celebrity Mega Show',
  kerala_arts: 'Kerala Traditional Arts',
  wedding_orchestra: 'Wedding Live Ensemble',
};

export const REHEARSAL_FOCUS_LABELS: Record<RehearsalFocus, string> = {
  full_orchestra: 'Full Orchestra',
  vocals: 'Vocal Harmonies',
  fusion_arrangement: 'Fusion Arrangement',
  sound_check: 'Sound & Stage Check',
  folk_medley: 'Folk & Nadanpattu Medley',
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  inquiry: 'Inquiry',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const REHEARSAL_STATUS_LABELS: Record<RehearsalStatus, string> = {
  scheduled: 'Scheduled',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const VALIDATION_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  titleMax: 140,
  emailMax: 160,
  phoneMin: 7,
  phoneMax: 30,
  venueMax: 200,
  cityMax: 80,
  notesMax: 1200,
  rehearsalNotesMax: 1000,
  urlMax: 500,
  songIdsMax: 15,
  assignedMembersMax: 20,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  emailPattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
} as const;

export function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}
