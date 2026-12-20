import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { frame } from '../lib/media';
import { Magnetic } from './fx/Magnetic';
import { Reveal } from './fx/Reveal';
import { PageHero } from './PageHero';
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

  const field = (
    label: string,
    input: React.ReactNode,
    span = false,
  ) => (
    <label className={`block ${span ? 'sm:col-span-2' : ''}`}>
      <span className="field-label">{label}</span>
      {input}
    </label>
  );

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Event bookings"
        title="Let's put your night on stage."
        malayalam="സംഗീതരാവ്"
        image={frame('j4P1qDiQJTs')}
        intro="Peak Kerala festival and wedding dates (December to May) fill early. Send your date, venue and preferred lineup and the booking desk will reply with availability, stage requirements and package details."
      />

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          {/* Contact column */}
          <Reveal stagger={0.08} className="lg:col-span-4 lg:sticky lg:top-28 space-y-10">
            <div data-reveal-item>
              <p className="field-label mb-3">Direct booking line · {TROUPE_INFO.leader}</p>
              {TROUPE_INFO.phones.map((p) => (
                <a
                  key={p}
                  href={`tel:${p.replace(/\s/g, '')}`}
                  className="block font-display text-2xl lg:text-3xl font-semibold text-cream hover:text-gold transition-colors tabular-nums"
                >
                  {p}
                </a>
              ))}
            </div>
            <div data-reveal-item className="flex flex-wrap gap-3">
              <a href={TROUPE_INFO.whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href={`mailto:${TROUPE_INFO.email}`} className="btn btn-ghost">
                <Mail className="w-4 h-4" /> Email
              </a>
            </div>
            <div data-reveal-item className="space-y-6 border-t border-cream/10 pt-8">
              {TROUPE_INFO.addresses.map((addr) => (
                <div key={addr.label} className="flex gap-3">
                  <MapPin className="w-4 h-4 text-gold mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-cream">{addr.label}</p>
                    <p className="text-sm text-mute leading-relaxed mt-1">
                      {addr.line1}
                      <br />
                      {addr.line2}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={0.1} className="lg:col-span-8">
            <div className="relative rounded-3xl border border-cream/10 bg-ink-2 p-6 sm:p-10 lg:p-14 overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-gold/10 blur-3xl"
              />
              {submittedRef ? (
                <div className="relative py-16 text-center">
                  <span className="mx-auto w-20 h-20 rounded-full bg-gold text-ink flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </span>
                  <h2 className="mt-8 font-display text-4xl font-extrabold tracking-tight text-cream">
                    Inquiry received.
                  </h2>
                  <p className="text-cream/65 mt-4 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out to {TROUPE_INFO.name}. Our team will check orchestra availability
                    and contact you shortly.
                  </p>
                  <p className="font-mono text-xs text-mute mt-6">Reference · {submittedRef}</p>
                  <button type="button" onClick={() => setSubmittedRef(null)} className="btn btn-ghost mt-10">
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="relative">
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-cream/10">
                    <h2 className="font-display text-3xl lg:text-4xl font-extrabold tracking-tight text-cream">
                      Booking inquiry
                    </h2>
                    <p className="text-xs text-mute max-w-xs">
                      Saved securely and visible only to our booking desk.
                    </p>
                  </div>

                  {error && (
                    <div role="alert" className="mt-6 p-4 rounded-xl border border-rose/40 bg-rose/10 text-sm text-[#ff9fbf]">
                      {error}
                    </div>
                  )}

                  <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
                    {field(
                      'Event name *',
                      <input
                        required
                        type="text"
                        maxLength={VALIDATION_LIMITS.titleMax}
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        placeholder="St. George Perunnal Musical Night"
                        className="field"
                      />,
                      true,
                    )}
                    {field(
                      'Your name *',
                      <input
                        required
                        type="text"
                        maxLength={VALIDATION_LIMITS.nameMax}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Full name"
                        className="field"
                      />,
                    )}
                    {field(
                      'Phone / WhatsApp *',
                      <input
                        required
                        type="tel"
                        maxLength={VALIDATION_LIMITS.phoneMax}
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="field tabular-nums"
                      />,
                    )}
                    {field(
                      'Email *',
                      <input
                        required
                        type="email"
                        maxLength={VALIDATION_LIMITS.emailMax}
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="field"
                      />,
                      true,
                    )}

                    <fieldset className="sm:col-span-2">
                      <legend className="field-label mb-4">Occasion</legend>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(EVENT_TYPE_LABELS) as BookingEventType[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={eventType === key}
                            onClick={() => setEventType(key)}
                            className="chip !text-[13px] !py-2.5 !px-4"
                          >
                            {EVENT_TYPE_LABELS[key]}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <fieldset className="sm:col-span-2">
                      <legend className="field-label mb-4">Format</legend>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(FORMAT_LABELS) as PerformanceFormat[]).map((key) => (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={format === key}
                            onClick={() => setFormat(key)}
                            className="chip !text-[13px] !py-2.5 !px-4"
                          >
                            {FORMAT_LABELS[key]}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    {field(
                      'Event date *',
                      <input
                        required
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="field tabular-nums"
                      />,
                    )}
                    {field(
                      'Start time',
                      <input type="time" value={eventTime} onChange={(e) => setEventTime(e.target.value)} className="field tabular-nums" />,
                    )}
                    {field(
                      'Venue / ground *',
                      <input
                        required
                        type="text"
                        maxLength={VALIDATION_LIMITS.venueMax}
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="Hall, church, temple ground or lawn"
                        className="field"
                      />,
                    )}
                    {field(
                      'City / town *',
                      <input
                        required
                        type="text"
                        maxLength={VALIDATION_LIMITS.cityMax}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Kochi"
                        className="field"
                      />,
                    )}
                    {field(
                      'Expected audience',
                      <input
                        type="number"
                        min={1}
                        max={500000}
                        value={expectedAudience}
                        onChange={(e) => setExpectedAudience(e.target.value)}
                        className="field tabular-nums"
                      />,
                    )}
                    {field(
                      'Budget (optional)',
                      <input
                        type="text"
                        maxLength={60}
                        value={budgetEstimate}
                        onChange={(e) => setBudgetEstimate(e.target.value)}
                        placeholder="₹75,000 – ₹1,25,000"
                        className="field"
                      />,
                    )}
                    {field(
                      'Song requests, guest artists or notes',
                      <textarea
                        rows={4}
                        maxLength={VALIDATION_LIMITS.notesMax}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Song requests, language mix (Malayalam / Tamil / Hindi), sound setup or dance troupe preferences."
                        className="field resize-none"
                      />,
                      true,
                    )}
                  </div>

                  <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <p className="text-xs text-mute max-w-sm">
                      We usually reply within a day. For urgent dates, call or WhatsApp the booking line.
                    </p>
                    <Magnetic>
                      <button type="submit" disabled={submitting} className="btn btn-primary !px-8 !py-5 disabled:opacity-60">
                        {submitting ? 'Sending…' : 'Send inquiry'}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </Magnetic>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
