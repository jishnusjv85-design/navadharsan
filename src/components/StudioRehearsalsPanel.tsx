import { useState, type FormEvent } from 'react';
import { Calendar, Plus, Trash2, X } from 'lucide-react';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { deleteRehearsal, saveRehearsal } from '../lib/troupeService';
import {
  REHEARSAL_FOCUS_LABELS,
  REHEARSAL_STATUS_LABELS,
  type BookingRecord,
  type MemberRecord,
  type RehearsalFocus,
  type RehearsalRecord,
  type RehearsalStatus,
  type SongRecord,
} from '../types/troupe';

interface StudioRehearsalsPanelProps {
  rehearsals: RehearsalRecord[];
  bookings: BookingRecord[];
  songs: SongRecord[];
  members: MemberRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

function statusClass(status: RehearsalStatus): string {
  if (status === 'completed') return 'text-[#1F6F4A]';
  if (status === 'in_progress') return 'text-[#A67C2E]';
  if (status === 'cancelled') return 'text-[#8C2D2D]';
  return 'text-[#525049]';
}

export function StudioRehearsalsPanel({
  rehearsals,
  bookings,
  songs,
  members,
  loading,
  onRefresh,
}: StudioRehearsalsPanelProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('19:30');
  const [location, setLocation] = useState('Vennala Studio, Kochi');
  const [focus, setFocus] = useState<RehearsalFocus>('full_orchestra');
  const [status, setStatus] = useState<RehearsalStatus>('scheduled');
  const [bookingRef, setBookingRef] = useState('');
  const [selectedSongs, setSelectedSongs] = useState<string[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setDate('');
    setStartTime('16:00');
    setEndTime('19:30');
    setLocation('Vennala Studio, Kochi');
    setFocus('full_orchestra');
    setStatus('scheduled');
    setBookingRef('');
    setSelectedSongs([]);
    setSelectedMembers([]);
    setNotes('');
    setError(null);
    setShowModal(true);
  };

  const openEdit = (r: RehearsalRecord) => {
    setEditingId(r.id);
    setTitle(r.title);
    setDate(r.date);
    setStartTime(r.startTime);
    setEndTime(r.endTime);
    setLocation(r.location);
    setFocus(r.focus);
    setStatus(r.status);
    setBookingRef(r.bookingRef);
    setSelectedSongs(r.songIds);
    setSelectedMembers(r.assignedMembers);
    setNotes(r.notes);
    setError(null);
    setShowModal(true);
  };

  const toggleItem = (list: string[], setList: (next: string[]) => void, val: string, max: number) => {
    if (list.includes(val)) {
      setList(list.filter((i) => i !== val));
    } else if (list.length < max) {
      setList([...list, val]);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await saveRehearsal(
        {
          title,
          date,
          startTime,
          endTime,
          location,
          focus,
          status,
          bookingRef,
          songIds: selectedSongs,
          assignedMembers: selectedMembers,
          notes,
        },
        editingId,
      );
      setShowModal(false);
      await onRefresh();
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      await deleteRehearsal(id);
      setShowModal(false);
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
            Rehearsal Schedule
          </h2>
          <p className="text-sm text-[#525049] mt-1">
            Coordinate Vennala &amp; Maradu studio sessions, call times, songs, and
            ensemble sections.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Schedule Rehearsal
        </button>
      </div>

      {error && (
        <div className="p-3.5 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 bg-[#F3F1EC] animate-pulse" />
          ))}
        </div>
      ) : rehearsals.length === 0 ? (
        <div className="py-14 text-center border border-[#E5E1D8] bg-white">
          <Calendar className="w-7 h-7 text-[#A67C2E] mx-auto mb-3" />
          <p className="font-display text-xl text-[#141311]">
            No rehearsal sessions scheduled
          </p>
          <p className="text-xs text-[#6B675E] mt-1">
            Plan your next soundcheck, vocal rehearsal, or fusion medley practice.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E1D8] border border-[#E5E1D8] bg-white">
          {rehearsals.map((r) => (
            <div
              key={r.id}
              className="p-6 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="font-mono font-medium text-[#141311] tabular-nums">
                    {r.date} · {r.startTime}–{r.endTime}
                  </span>
                  <span aria-hidden="true" className="text-[#B5B0A4]">·</span>
                  <span className="text-[#525049]">
                    {REHEARSAL_FOCUS_LABELS[r.focus]}
                  </span>
                  <span aria-hidden="true" className="text-[#B5B0A4]">·</span>
                  <span className={`font-semibold ${statusClass(r.status)}`}>
                    {REHEARSAL_STATUS_LABELS[r.status]}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#141311]">
                  {r.title}
                </h3>
                <p className="text-xs text-[#6B675E]">
                  {r.location}
                  {r.bookingRef ? ` · Prep for: ${r.bookingRef}` : ''}
                </p>
                {r.songIds.length > 0 && (
                  <p className="text-xs text-[#525049]">
                    <strong className="text-[#141311]">Setlist:</strong>{' '}
                    {r.songIds.join(', ')}
                  </p>
                )}
                {r.assignedMembers.length > 0 && (
                  <p className="text-xs text-[#525049]">
                    <strong className="text-[#141311]">Crew:</strong>{' '}
                    {r.assignedMembers.join(', ')}
                  </p>
                )}
                {r.notes && (
                  <p className="text-xs text-[#6B675E] leading-relaxed">{r.notes}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => openEdit(r)}
                className="text-xs font-medium text-[#A67C2E] hover:text-[#141311] cursor-pointer whitespace-nowrap shrink-0 self-start"
              >
                Edit Session
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white border border-[#E5E1D8] max-w-xl w-full p-7 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EFECE5]">
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                {editingId ? 'Edit Rehearsal' : 'Schedule Rehearsal'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowModal(false)}
                className="w-9 h-9 flex items-center justify-center border border-[#E5E1D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 pt-5">
              <div>
                <label className="block text-xs font-medium text-[#141311] mb-1">
                  Session Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Pre-Festival Medley Run-through"
                  className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Start
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    End
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Studio / Location *
                  </label>
                  <input
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Focus
                  </label>
                  <select
                    value={focus}
                    onChange={(e) => setFocus(e.target.value as RehearsalFocus)}
                    className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                  >
                    {(Object.keys(REHEARSAL_FOCUS_LABELS) as RehearsalFocus[]).map((k) => (
                      <option key={k} value={k}>
                        {REHEARSAL_FOCUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as RehearsalStatus)}
                    className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                  >
                    {(Object.keys(REHEARSAL_STATUS_LABELS) as RehearsalStatus[]).map((k) => (
                      <option key={k} value={k}>
                        {REHEARSAL_STATUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1">
                    Linked Booking (Optional)
                  </label>
                  <select
                    value={bookingRef}
                    onChange={(e) => setBookingRef(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                  >
                    <option value="">General rehearsal</option>
                    {bookings.map((b) => (
                      <option key={b.id} value={b.eventName}>
                        {b.eventName} ({b.eventDate})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#141311] mb-2">
                  Songs to Practice ({selectedSongs.length}/15)
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 border border-[#EFECE5] bg-[#FAF9F6]">
                  {songs.map((s) => {
                    const active = selectedSongs.includes(s.title);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleItem(selectedSongs, setSelectedSongs, s.title, 15)}
                        className={`px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#141311] text-[#FAF9F6]'
                            : 'bg-white text-[#525049] border border-[#E5E1D8]'
                        }`}
                      >
                        {s.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#141311] mb-2">
                  Assigned Members / Sections ({selectedMembers.length}/20)
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 border border-[#EFECE5] bg-[#FAF9F6]">
                  {members.map((m) => {
                    const active = selectedMembers.includes(m.name);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleItem(selectedMembers, setSelectedMembers, m.name, 20)}
                        className={`px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#A67C2E] text-white'
                            : 'bg-white text-[#525049] border border-[#E5E1D8]'
                        }`}
                      >
                        {m.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141311] mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Bring capo, spare violin strings, tempo sheet..."
                  className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {editingId ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(editingId)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C2D2D] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Session
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer"
                >
                  {busy ? 'Saving…' : 'Save Session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
