import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { TROUPE_INFO } from '../data/troupeSeed';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { submitBooking } from '../lib/troupeService';
import {
  EVENT_TYPE_LABELS,
  FORMAT_LABELS,
  VALIDATION_LIMITS,
  type BookingEventType,
  type PerformanceFormat,
} from '../types/troupe';

interface BookEventViewProps {
  prefillNotes?: string;
  onClearPrefill?: () => void;
}

export function BookEventView({ prefillNotes, onClearPrefill }: BookEventViewProps) {
  const [eventName, setEventName] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [eventType, setEventType] = useState<BookingEventType>('temple_festival');
  const [format, setFormat] = useState<PerformanceFormat>('ganamela');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('18:30');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Kochi');
  const [expectedAudience, setExpectedAudience] = useState('500');
  const [budgetEstimate, setBudgetEstimate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (prefillNotes) {
      setNotes((prev) => (prev ? `${prev}\n${prefillNotes}` : prefillNotes));
      onClearPrefill?.();
    }
  }, [prefillNotes, onClearPrefill]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (eventName.trim().length < 2) {
      setError('Please enter an event name.');
      return;
    }
    if (clientName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!VALIDATION_LIMITS.emailPattern.test(clientEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (clientPhone.trim().length < VALIDATION_LIMITS.phoneMin) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!VALIDATION_LIMITS.datePattern.test(eventDate)) {
      setError('Please select a valid event date.');
      return;
    }
    if (venue.trim().length < 2 || city.trim().length < 2) {
      setError('Please provide the venue name and city.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitBooking({
        eventName,
        clientName,
        clientEmail,
        clientPhone,
        eventType,
        format,
        eventDate,
        eventTime,
        venue,
        city,
        expectedAudience: Number(expectedAudience) || 250,
        budgetEstimate,
        notes,
      });
      setSubmittedRef(id);
      setEventName('');
      setVenue('');
      setNotes('');
      setBudgetEstimate('');
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left info column */}
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold tracking-wide text-[#A67C2E] mb-3">
            Event Bookings
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-balance text-[#141311]">
            Reserve Cochin Navadharsan for your next stage
          </h1>
          <p className="text-sm text-[#525049] leading-relaxed mt-4">
            Peak Kerala festival and wedding dates (December–May) fill early. Send
            your date, venue, and preferred lineup — our management desk responds
            with availability, stage requirements, and package details.
          </p>

          <div className="mt-10 space-y-6 border-t border-[#E5E1D8] pt-8 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#A67C2E] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#141311]">
                  Direct Booking Lines ({TROUPE_INFO.leader})
                </p>
                <p className="font-mono text-xs text-[#525049] mt-1 tabular-nums">
                  {TROUPE_INFO.phones.join(' · ')}
                </p>
                <a
                  href={TROUPE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#A67C2E] hover:text-[#141311] mt-1.5"
                >
                  Message on WhatsApp
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#A67C2E] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#141311]">Email</p>
                <a
                  href={`mailto:${TROUPE_INFO.email}`}
                  className="text-xs text-[#525049] hover:text-[#141311]"
                >
                  {TROUPE_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#A67C2E] mt-1 shrink-0" />
              <div className="space-y-3">
                {TROUPE_INFO.addresses.map((addr) => (
                  <div key={addr.label}>
                    <p className="font-semibold text-[#141311]">{addr.label}</p>
                    <p className="text-xs text-[#525049] leading-relaxed">
                      {addr.line1}
                      <br />
                      {addr.line2}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right form column */}
        <div className="lg:col-span-7 bg-white border border-[#E5E1D8] p-7 lg:p-10">
          {submittedRef ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#1F6F4A] mx-auto mb-4" />
              <h2 className="font-display text-2xl font-semibold text-[#141311]">
                Booking inquiry received
              </h2>
              <p className="text-sm text-[#525049] mt-2 max-w-md mx-auto leading-relaxed">
                Thank you for reaching out to {TROUPE_INFO.name}. Our team will check
                orchestra availability and contact you shortly.
              </p>
              <p className="font-mono text-xs text-[#726E65] mt-4">
                Reference ID: {submittedRef}
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-7 px-5 py-2.5 text-xs font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] cursor-pointer"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="pb-4 border-b border-[#EFECE5]">
                <h2 className="font-display text-2xl font-semibold text-[#141311]">
                  Booking Inquiry Form
                </h2>
                <p className="text-xs text-[#6B675E] mt-1">
                  Your inquiry is saved securely and visible only to our booking desk.
                </p>
              </div>

              {error && (
                <div className="p-3.5 border border-[#8C2D2D]/40 bg-[#8C2D2D]/5 text-xs text-[#8C2D2D]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Event Name *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={VALIDATION_LIMITS.titleMax}
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g. St. George Perunnal Musical Night"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Contact Name *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={VALIDATION_LIMITS.nameMax}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={VALIDATION_LIMITS.phoneMax}
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={VALIDATION_LIMITS.emailMax}
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Event Type
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as BookingEventType)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  >
                    {(Object.keys(EVENT_TYPE_LABELS) as BookingEventType[]).map((key) => (
                      <option key={key} value={key}>
                        {EVENT_TYPE_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Preferred Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as PerformanceFormat)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  >
                    {(Object.keys(FORMAT_LABELS) as PerformanceFormat[]).map((key) => (
                      <option key={key} value={key}>
                        {FORMAT_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Event Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono tabular-nums focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono tabular-nums focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Venue / Ground *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={VALIDATION_LIMITS.venueMax}
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Hall, church, temple ground, or lawn"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    City / Town *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={VALIDATION_LIMITS.cityMax}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Kochi"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Expected Audience
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500000}
                    value={expectedAudience}
                    onChange={(e) => setExpectedAudience(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] font-mono tabular-nums focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Estimated Budget (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={budgetEstimate}
                    onChange={(e) => setBudgetEstimate(e.target.value)}
                    placeholder="e.g. ₹75,000 – ₹1,25,000"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#141311] mb-1.5">
                    Requested Songs, Celebrity Artists or Notes
                  </label>
                  <textarea
                    rows={4}
                    maxLength={VALIDATION_LIMITS.notesMax}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share song requests, language mix (Malayalam/Tamil/Hindi), sound setup notes, or dance troupe preferences."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCD7CC] bg-[#FAF9F6] focus:outline-none focus:border-[#A67C2E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3 text-sm font-semibold bg-[#141311] text-[#FAF9F6] hover:bg-[#2C2A26] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Inquiry…' : 'Send Booking Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
