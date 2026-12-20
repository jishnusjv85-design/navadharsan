import { useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import {
  deleteGalleryPhoto,
  deleteMember,
  deleteSong,
  saveGalleryPhoto,
  saveMember,
  saveSong,
} from '../lib/troupeService';
import type {
  GalleryCategory,
  GalleryPhotoRecord,
  MemberRecord,
  MemberSection,
  SongCategory,
  SongLanguage,
  SongRecord,
} from '../types/troupe';
import { SafeImage } from './SafeImage';

// ---- Songs Manager ----
export function StudioSongsManager({
  songs,
  onRefresh,
}: {
  songs: SongRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SongRecord | null>(null);
  const [title, setTitle] = useState('');
  const [movieOrAlbum, setMovieOrAlbum] = useState('');
  const [originalSinger, setOriginalSinger] = useState('');
  const [language, setLanguage] = useState<SongLanguage>('Malayalam');
  const [category, setCategory] = useState<SongCategory>('Melody');
  const [tempo, setTempo] = useState('');
  const [musicalKey, setMusicalKey] = useState('');
  const [duration, setDuration] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [featured, setFeatured] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setMovieOrAlbum('');
    setOriginalSinger('');
    setLanguage('Malayalam');
    setCategory('Melody');
    setTempo('');
    setMusicalKey('');
    setDuration('');
    setYoutubeUrl('');
    setNotes('');
    setFeatured(false);
    setError(null);
    setOpen(true);
  };

  const openEdit = (s: SongRecord) => {
    setEditing(s);
    setTitle(s.title);
    setMovieOrAlbum(s.movieOrAlbum);
    setOriginalSinger(s.originalSinger);
    setLanguage(s.language);
    setCategory(s.category);
    setTempo(s.tempo);
    setMusicalKey(s.musicalKey);
    setDuration(s.duration);
    setYoutubeUrl(s.youtubeUrl);
    setNotes(s.notes);
    setFeatured(s.featured);
    setError(null);
    setOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await saveSong(
        {
          title,
          movieOrAlbum,
          originalSinger,
          language,
          category,
          tempo,
          musicalKey,
          duration,
          youtubeUrl,
          notes,
          featured,
        },
        editing && !editing.isBundled ? editing.id : undefined,
      );
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (s: SongRecord) => {
    if (s.isBundled) return;
    setBusy(true);
    setError(null);
    try {
      await deleteSong(s.id);
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#141311]">
            Song Catalog Manager
          </h2>
          <p className="text-sm text-[#525049] mt-1">
            Add new stage arrangements, update keys/tempos, and feature signature tracks.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Song
        </button>
      </div>

      {error && (
        <div className="p-3 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
          {error}
        </div>
      )}

      <div className="divide-y divide-[#EFECE5] border border-[#E5E1D8] bg-white">
        {songs.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm text-[#141311]">
                {s.title} {s.featured ? '· Featured' : ''}
              </p>
              <p className="text-xs text-[#6B675E] mt-0.5">
                {s.language} · {s.category} · {s.musicalKey || 'Key TBD'} · {s.duration || '—'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEdit(s)}
              className="text-xs font-medium text-[#A67C2E] hover:text-[#141311] cursor-pointer"
            >
              {s.isBundled ? 'Copy to Cloud' : 'Edit'}
            </button>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6" onClick={() => setOpen(false)}>
          <div className="bg-white border border-[#E5E1D8] max-w-lg w-full p-7 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-[#EFECE5]">
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                {editing && !editing.isBundled ? 'Edit Song' : 'Add Song'}
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="w-9 h-9 border border-[#E5E1D8] flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 pt-4">
              <input required placeholder="Song Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Film / Album" value={movieOrAlbum} onChange={(e) => setMovieOrAlbum(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
                <input placeholder="Original Singer" value={originalSinger} onChange={(e) => setOriginalSinger(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={language} onChange={(e) => setLanguage(e.target.value as SongLanguage)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]">
                  {(['Malayalam', 'Tamil', 'Hindi', 'Instrumental', 'Folk'] as SongLanguage[]).map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                <select value={category} onChange={(e) => setCategory(e.target.value as SongCategory)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]">
                  {(['Melody', 'Fast Beat', 'Retro Classic', 'Fusion', 'Devotional & Folk', 'Stage Finale'] as SongCategory[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input placeholder="Key (e.g. D Maj)" value={musicalKey} onChange={(e) => setMusicalKey(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono" />
                <input placeholder="Tempo (BPM)" value={tempo} onChange={(e) => setTempo(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono" />
                <input placeholder="Length (04:30)" value={duration} onChange={(e) => setDuration(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono" />
              </div>
              <input placeholder="YouTube URL (https://...)" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <textarea rows={2} placeholder="Arrangement notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <label className="flex items-center gap-2 text-xs text-[#141311]">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                Feature on Home page
              </label>
              <div className="flex items-center justify-between pt-2">
                {editing && !editing.isBundled ? (
                  <button type="button" disabled={busy} onClick={() => handleDelete(editing)} className="inline-flex items-center gap-1 text-xs text-[#8C2D2D] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                ) : <span />}
                <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer">
                  {busy ? 'Saving…' : 'Save Song'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Gallery Manager ----
export function StudioGalleryManager({
  photos,
  onRefresh,
}: {
  photos: GalleryPhotoRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryPhotoRecord | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Ganamela');
  const [year, setYear] = useState('2026');
  const [location, setLocation] = useState('Kochi, Kerala');
  const [imageUrl, setImageUrl] = useState('');
  const [credit, setCredit] = useState('');
  const [featured, setFeatured] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setCaption('');
    setCategory('Ganamela');
    setYear('2026');
    setLocation('Kochi, Kerala');
    setImageUrl('');
    setCredit('');
    setFeatured(false);
    setError(null);
    setOpen(true);
  };

  const openEdit = (p: GalleryPhotoRecord) => {
    setEditing(p);
    setTitle(p.title);
    setCaption(p.caption);
    setCategory(p.category);
    setYear(p.year);
    setLocation(p.location);
    setImageUrl(p.imageUrl);
    setCredit(p.credit);
    setFeatured(p.featured);
    setError(null);
    setOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await saveGalleryPhoto(
        { title, caption, category, year, location, imageUrl, credit, featured },
        editing && !editing.isBundled ? editing.id : undefined,
      );
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (p: GalleryPhotoRecord) => {
    if (p.isBundled) return;
    setBusy(true);
    try {
      await deleteGalleryPhoto(p.id);
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#141311]">
            Photo Gallery Manager
          </h2>
          <p className="text-sm text-[#525049] mt-1">
            Curate stage photographs using hosted HTTPS image URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Photo
        </button>
      </div>

      {error && (
        <div className="p-3 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {photos.map((p) => (
          <div key={p.id} className="bg-white border border-[#E5E1D8] overflow-hidden">
            <div className="aspect-[4/3] bg-[#141311]">
              <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" fallbackTitle={p.title} />
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#141311] truncate">{p.title}</p>
                <p className="text-xs text-[#6B675E]">{p.category} · {p.year}</p>
              </div>
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="text-xs font-medium text-[#A67C2E] hover:text-[#141311] cursor-pointer shrink-0"
              >
                {p.isBundled ? 'Copy' : 'Edit'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6" onClick={() => setOpen(false)}>
          <div className="bg-white border border-[#E5E1D8] max-w-lg w-full p-7 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-[#EFECE5]">
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                {editing && !editing.isBundled ? 'Edit Photo' : 'Add Gallery Photo'}
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="w-9 h-9 border border-[#E5E1D8] flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 pt-4">
              <input required placeholder="Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <input placeholder="Image URL (https://...)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <div className="grid grid-cols-2 gap-3">
                <select value={category} onChange={(e) => setCategory(e.target.value as GalleryCategory)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]">
                  {(['Ganamela', 'Temple Festival', 'Fusion', 'Wedding', 'Rehearsal', 'Mega Show'] as GalleryCategory[]).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
                <input placeholder="Credit" value={credit} onChange={(e) => setCredit(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              </div>
              <textarea rows={2} placeholder="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <div className="flex items-center justify-between pt-2">
                {editing && !editing.isBundled ? (
                  <button type="button" disabled={busy} onClick={() => handleDelete(editing)} className="inline-flex items-center gap-1 text-xs text-[#8C2D2D] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                ) : <span />}
                <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer">
                  {busy ? 'Saving…' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Members Manager ----
export function StudioMembersManager({
  members,
  onRefresh,
}: {
  members: MemberRecord[];
  onRefresh: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MemberRecord | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [section, setSection] = useState<MemberSection>('Vocals');
  const [instruments, setInstruments] = useState('');
  const [yearsActive, setYearsActive] = useState('');
  const [bio, setBio] = useState('');
  const [notableShow, setNotableShow] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isLead, setIsLead] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setName('');
    setRole('');
    setSection('Vocals');
    setInstruments('');
    setYearsActive('Core Ensemble');
    setBio('');
    setNotableShow('');
    setPhotoUrl('');
    setIsLead(false);
    setError(null);
    setOpen(true);
  };

  const openEdit = (m: MemberRecord) => {
    setEditing(m);
    setName(m.name);
    setRole(m.role);
    setSection(m.section);
    setInstruments(m.instruments);
    setYearsActive(m.yearsActive);
    setBio(m.bio);
    setNotableShow(m.notableShow);
    setPhotoUrl(m.photoUrl);
    setIsLead(m.isLead);
    setError(null);
    setOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await saveMember(
        { name, role, section, instruments, yearsActive, bio, notableShow, photoUrl, isLead },
        editing && !editing.isBundled ? editing.id : undefined,
      );
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (m: MemberRecord) => {
    if (m.isBundled) return;
    setBusy(true);
    try {
      await deleteMember(m.id);
      setOpen(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#141311]">
            Member Directory Manager
          </h2>
          <p className="text-sm text-[#525049] mt-1">
            Keep public artist profiles updated without exposing private phone numbers or emails.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {error && (
        <div className="p-3 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
          {error}
        </div>
      )}

      <div className="divide-y divide-[#EFECE5] border border-[#E5E1D8] bg-white">
        {members.map((m) => (
          <div key={m.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm text-[#141311]">
                {m.name} {m.isLead ? '· Lead' : ''}
              </p>
              <p className="text-xs text-[#6B675E] mt-0.5">
                {m.role} · {m.section} · {m.yearsActive}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openEdit(m)}
              className="text-xs font-medium text-[#A67C2E] hover:text-[#141311] cursor-pointer"
            >
              {m.isBundled ? 'Copy to Cloud' : 'Edit'}
            </button>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6" onClick={() => setOpen(false)}>
          <div className="bg-white border border-[#E5E1D8] max-w-lg w-full p-7 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-[#EFECE5]">
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                {editing && !editing.isBundled ? 'Edit Member' : 'Add Member'}
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="w-9 h-9 border border-[#E5E1D8] flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 pt-4">
              <input required placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Role *" value={role} onChange={(e) => setRole(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
                <select value={section} onChange={(e) => setSection(e.target.value as MemberSection)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]">
                  {(['Leadership', 'Vocals', 'Keys & Strings', 'Percussion', 'Fusion & Winds', 'Sound & Stage'] as MemberSection[]).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Instruments" value={instruments} onChange={(e) => setInstruments(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
                <input placeholder="Years Active" value={yearsActive} onChange={(e) => setYearsActive(e.target.value)} className="px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              </div>
              <input placeholder="Notable Show / Credit" value={notableShow} onChange={(e) => setNotableShow(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <input placeholder="Portrait URL (https://...)" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <textarea rows={2} placeholder="Short bio" value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]" />
              <label className="flex items-center gap-2 text-xs text-[#141311]">
                <input type="checkbox" checked={isLead} onChange={(e) => setIsLead(e.target.checked)} />
                Feature at top of directory
              </label>
              <div className="flex items-center justify-between pt-2">
                {editing && !editing.isBundled ? (
                  <button type="button" disabled={busy} onClick={() => handleDelete(editing)} className="inline-flex items-center gap-1 text-xs text-[#8C2D2D] cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                ) : <span />}
                <button type="submit" disabled={busy} className="px-5 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] cursor-pointer">
                  {busy ? 'Saving…' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
