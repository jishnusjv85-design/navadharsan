import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import {
  deleteBooking,
  submitBooking,
  updateBookingAdmin,
} from '../lib/troupeService';
import {
  BOOKING_STATUS_LABELS,
  EVENT_TYPE_LABELS,
  FORMAT_LABELS,
  type BookingEventType,
  type BookingRecord,
  type BookingStatus,
  type PerformanceFormat,
} from '../types/troupe';

interface StudioBookingsPanelProps {
  bookings: BookingRecord[];
  isAdmin: boolean;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

const STATUS_TABS: ('all' | BookingStatus)[] = [
  'all',
  'inquiry',
  'confirmed',
  'completed',
  'cancelled',
];

function statusTextColor(status: BookingStatus): string {
  if (status === 'confirmed') return 'text-[#1F6F4A]';
  if (status === 'inquiry') return 'text-[#A67C2E]';
  if (status === 'cancelled') return 'text-[#8C2D2D]';
  return 'text-[#525049]';
}

export function StudioBookingsPanel({
  bookings,
  isAdmin,
  loading,
  onRefresh,
}: StudioBookingsPanelProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | BookingStatus>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Edit drawer fields
  const [editStatus, setEditStatus] = useState<BookingStatus>('inquiry');
  const [editBudget, setEditBudget] = useState('');
  const [editAdminNotes, setEditAdminNotes] = useState('');

  // Quick Add form fields
  const [newEventName, setNewEventName] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newEventType, setNewEventType] = useState<BookingEventType>('wedding');
  const [newFormat, setNewFormat] = useState<PerformanceFormat>('ganamela');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('18:30');
  const [newVenue, setNewVenue] = useState('');
  const [newCity, setNewCity] = useState('Kochi');
  const [newAudience, setNewAudience] = useState('400');
  const [newNotes, setNewNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filterStatus !== 'all' && b.status !== filterStatus) return false;
      if (!q) return true;
      return (
        b.eventName.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.venue.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q)
      );
    });
  }, [bookings, filterStatus, search]);

  const openEditor = (booking: BookingRecord) => {
    setSelected(booking);
    setEditStatus(booking.status);
    setEditBudget(booking.budgetEstimate || '');
    setEditAdminNotes(booking.adminNotes || '');
    setError(null);
  };

  const handleSaveBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      await updateBookingAdmin(selected.id, {
        status: editStatus,
        budgetEstimate: editBudget,
        adminNotes: editAdminNotes,
      });
      await onRefresh();
      setSelected(null);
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
      await deleteBooking(id);
      await onRefresh();
      setSelected(null);
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleAddBooking = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await submitBooking(
        {
          eventName: newEventName,
          clientName: newClientName,
          clientEmail: newClientEmail,
          clientPhone: newClientPhone,
          eventType: newEventType,
          format: newFormat,
          eventDate: newDate,
          eventTime: newTime,
          venue: newVenue,
          city: newCity,
          expectedAudience: Number(newAudience) || 250,
          status: 'confirmed',
          notes: newNotes,
        },
        isAdmin,
      );
      setShowAdd(false);
      setNewEventName('');
      setNewClientName('');
      setNewClientEmail('');
      setNewClientPhone('');
      setNewVenue('');
      setNewNotes('');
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
            Event Bookings
          </h2>
          <p className="text-sm text-[#525049] mt-1">
            {isAdmin
              ? 'Review client inquiries, confirm stage dates, and track show notes.'
              : 'Your submitted inquiries appear below.'}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setShowAdd(true);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Booking
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
          {error}
        </div>
      )}

      {/* Filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5E1D8]">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filterStatus === tab
                  ? 'bg-[#141311] text-[#FAF9F6]'
                  : 'bg-[#F3F1EC] text-[#525049] hover:text-[#141311]'
              }`}
            >
              {tab === 'all' ? 'All' : BOOKING_STATUS_LABELS[tab]}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#726E65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or clients..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#DCD7CC] focus:outline-none focus:border-[#A67C2E]"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-[#F3F1EC] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-14 text-center border border-[#E5E1D8] bg-white">
          <p className="font-display text-xl text-[#141311]">No bookings match this view</p>
          <p className="text-xs text-[#6B675E] mt-1">
            {isAdmin
              ? 'New inquiries from the public booking form appear here automatically.'
              : 'Use the Book page to send your first performance inquiry.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white border border-[#E5E1D8]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E1D8] text-xs font-medium text-[#726E65]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Event &amp; Venue</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4 text-right">Audience</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-[#141311] tabular-nums whitespace-nowrap">
                    {b.eventDate}
                    <div className="text-[#8E8A80]">{b.eventTime}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#141311]">{b.eventName}</p>
                    <p className="text-xs text-[#6B675E]">
                      {b.venue}, {b.city} · {EVENT_TYPE_LABELS[b.eventType]}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <p className="font-medium text-[#141311]">{b.clientName}</p>
                    <p className="text-[#6B675E] font-mono tabular-nums">{b.clientPhone}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#525049]">
                    {FORMAT_LABELS[b.format]}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs text-[#141311] tabular-nums">
                    {b.expectedAudience.toLocaleString()}
                  </td>
                  <td className={`py-3.5 px-4 text-xs font-semibold ${statusTextColor(b.status)}`}>
                    {BOOKING_STATUS_LABELS[b.status]}
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditor(b)}
                        className="text-xs font-medium text-[#A67C2E] hover:text-[#141311] cursor-pointer whitespace-nowrap"
                      >
                        Manage
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manage Booking Modal */}
      {selected && isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-[#E5E1D8] max-w-lg w-full p-7 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFECE5]">
              <div>
                <p className="font-mono text-xs text-[#A67C2E] tabular-nums">
                  {selected.eventDate} · {selected.eventTime}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#141311] mt-1">
                  {selected.eventName}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelected(null)}
                className="w-9 h-9 flex items-center justify-center border border-[#E5E1D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 text-xs text-[#525049] space-y-1.5 border-b border-[#EFECE5]">
              <p>
                <strong className="text-[#141311]">Client:</strong> {selected.clientName} ({selected.clientPhone} · {selected.clientEmail})
              </p>
              <p>
                <strong className="text-[#141311]">Venue:</strong> {selected.venue}, {selected.city}
              </p>
              <p>
                <strong className="text-[#141311]">Format:</strong> {FORMAT_LABELS[selected.format]}
              </p>
              {selected.notes && (
                <p className="pt-1">
                  <strong className="text-[#141311]">Client Notes:</strong> {selected.notes}
                </p>
              )}
            </div>

            <form onSubmit={handleSaveBooking} className="space-y-4 pt-5">
              <div>
                <label className="block text-xs font-medium text-[#141311] mb-1.5">
                  Booking Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                  className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                >
                  {(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {BOOKING_STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141311] mb-1.5">
                  Agreed Package / Estimate
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  placeholder="e.g. ₹95,000 (Advance paid)"
                  className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141311] mb-1.5">
                  Internal Management Notes
                </label>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={editAdminNotes}
                  onChange={(e) => setEditAdminNotes(e.target.value)}
                  placeholder="Sound vendor contact, call time, singer lineup..."
                  className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(selected.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C2D2D] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Booking
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer"
                >
                  {busy ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Booking Modal */}
      {showAdd && isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0C0A]/65 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="bg-white border border-[#E5E1D8] max-w-lg w-full p-7 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#EFECE5]">
              <h3 className="font-display text-2xl font-semibold text-[#141311]">
                Record Confirmed Booking
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAdd(false)}
                className="w-9 h-9 flex items-center justify-center border border-[#E5E1D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBooking} className="space-y-4 pt-5">
              <input
                required
                placeholder="Event Name *"
                value={newEventName}
                onChange={(e) => setNewEventName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Client Name *"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
                <input
                  required
                  placeholder="Phone *"
                  value={newClientPhone}
                  onChange={(e) => setNewClientPhone(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>
              <input
                required
                type="email"
                placeholder="Client Email *"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value as BookingEventType)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                >
                  {(Object.keys(EVENT_TYPE_LABELS) as BookingEventType[]).map((k) => (
                    <option key={k} value={k}>
                      {EVENT_TYPE_LABELS[k]}
                    </option>
                  ))}
                </select>
                <select
                  value={newFormat}
                  onChange={(e) => setNewFormat(e.target.value as PerformanceFormat)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                >
                  {(Object.keys(FORMAT_LABELS) as PerformanceFormat[]).map((k) => (
                    <option key={k} value={k}>
                      {FORMAT_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
                />
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Venue *"
                  value={newVenue}
                  onChange={(e) => setNewVenue(e.target.value)}
                  className="col-span-2 px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
                <input
                  required
                  placeholder="City *"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
                />
              </div>
              <input
                type="number"
                placeholder="Expected Audience"
                value={newAudience}
                onChange={(e) => setNewAudience(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono"
              />
              <textarea
                rows={2}
                placeholder="Notes"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#DCD7CC] bg-[#FAF9F6]"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer"
              >
                {busy ? 'Saving…' : 'Save Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
