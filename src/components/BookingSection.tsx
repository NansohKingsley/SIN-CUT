import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Calendar, Check, Clock, Copy, MapPin, MessageCircle, Phone } from 'lucide-react';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  BARBER_AVATAR_SRC,
  BARBER_NAME,
  FIELD_LIMITS,
  LOCATION_ZONES,
  SERVICES,
  SHOP_HOURS,
  TEL_HREF,
  TIME_SLOTS_BY_WEEKDAY,
  WHATSAPP_DISPLAY,
  buildBookingSummaryText,
  buildSlotId,
  buildWhatsAppBookingUrl,
  formatDisplayDate,
  formatLocalDateISO,
  formatNaira,
  formatTime12h,
  generateBookingRef,
  getNextOpenDateISO,
  getWeekdayFromISO,
  type BookingRecord,
} from '../data/shop';

interface BookingSectionProps {
  selectedServiceId: string;
  onServiceChange: (id: string) => void;
  selectedZoneId: string;
  onZoneChange: (id: string) => void;
  styleNotePreset: string;
  receipts: BookingRecord[];
  onReceiptSaved: (record: BookingRecord) => void;
}

export function BookingSection({
  selectedServiceId,
  onServiceChange,
  selectedZoneId,
  onZoneChange,
  styleNotePreset,
  receipts,
  onReceiptSaved,
}: BookingSectionProps) {
  const todayISO = useMemo(() => formatLocalDateISO(new Date()), []);
  const todayWeekday = useMemo(() => new Date().getDay(), []);

  const [dateISO, setDateISO] = useState<string>(() => getNextOpenDateISO());
  const [bookedTimes, setBookedTimes] = useState<Set<string>>(new Set());
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState('');

  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [styleNote, setStyleNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  useEffect(() => {
    if (styleNotePreset) {
      setStyleNote(styleNotePreset);
      setConfirmed(null);
    }
  }, [styleNotePreset]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId],
  );

  const selectedZone = useMemo(
    () => LOCATION_ZONES.find((z) => z.id === selectedZoneId) ?? LOCATION_ZONES[0],
    [selectedZoneId],
  );

  const totalPrice = selectedService.basePrice + selectedZone.travelFee;
  const selectedWeekday = useMemo(() => getWeekdayFromISO(dateISO), [dateISO]);
  const isClosedSunday = selectedWeekday === 0;

  const availableSlots = useMemo(
    () => TIME_SLOTS_BY_WEEKDAY[selectedWeekday] ?? [],
    [selectedWeekday],
  );

  const loadTakenSlots = useCallback(async (targetDate: string) => {
    if (!FIELD_LIMITS.datePattern.test(targetDate)) return;
    if (getWeekdayFromISO(targetDate) === 0) {
      setBookedTimes(new Set());
      return;
    }
    setLoadingSlots(true);
    setSlotsError('');
    const path = 'slots';
    try {
      const q = query(
        collection(db, path),
        where('date', '==', targetDate),
        where('status', '==', 'booked'),
        limit(30),
      );
      const snap = await getDocs(q);
      const taken = new Set<string>();
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (typeof d.time === 'string') {
          taken.add(d.time);
        }
      });
      setBookedTimes(taken);
    } catch (error) {
      setSlotsError('Could not refresh live slot availability. Please try again.');
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    void loadTakenSlots(dateISO);
  }, [dateISO, loadTakenSlots]);

  useEffect(() => {
    if (selectedTime && (!availableSlots.includes(selectedTime) || bookedTimes.has(selectedTime))) {
      setSelectedTime('');
    }
  }, [availableSlots, bookedTimes, selectedTime]);

  const handleCopySummary = async (record: BookingRecord) => {
    const summary = buildBookingSummaryText(record);
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedRef(record.reference);
      window.setTimeout(
        () => setCopiedRef((prev) => (prev === record.reference ? null : prev)),
        2200,
      );
    } catch {
      setCopiedRef(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedName = customerName.trim().slice(0, FIELD_LIMITS.nameMax);
    const trimmedPhone = customerPhone.trim().slice(0, FIELD_LIMITS.phoneMax);
    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    const trimmedAddress = addressDetails.trim().slice(0, FIELD_LIMITS.addressMax);
    const trimmedNote = styleNote.trim().slice(0, FIELD_LIMITS.styleNoteMax);

    if (!FIELD_LIMITS.datePattern.test(dateISO) || dateISO < todayISO) {
      setErrorMessage('Pick today or an upcoming date.');
      return;
    }
    if (isClosedSunday) {
      setErrorMessage('Sin Cut is closed on Sundays. Please pick Monday through Saturday.');
      return;
    }
    if (!selectedTime || !FIELD_LIMITS.timePattern.test(selectedTime)) {
      setErrorMessage('Choose an available time slot first.');
      return;
    }
    if (bookedTimes.has(selectedTime)) {
      setErrorMessage('That time slot was just booked. Please pick another time.');
      return;
    }
    if (trimmedAddress.length < FIELD_LIMITS.addressMin) {
      setErrorMessage('Enter your house, compound, or nearest landmark inside Langtang North.');
      return;
    }
    if (trimmedName.length < FIELD_LIMITS.nameMin) {
      setErrorMessage('Enter your full name so Selbol knows who booked.');
      return;
    }
    if (digitsOnly.length < FIELD_LIMITS.phoneMin) {
      setErrorMessage('Enter a valid phone or WhatsApp number.');
      return;
    }

    const slotId = buildSlotId(dateISO, selectedTime);
    const reference = generateBookingRef();
    const basePrice = Math.round(selectedService.basePrice);
    const travelFee = Math.round(selectedZone.travelFee);
    const finalTotal = basePrice + travelFee;

    setSubmitting(true);
    try {
      const batch = writeBatch(db);

      batch.set(doc(db, 'slots', slotId), {
        date: dateISO,
        time: selectedTime,
        serviceId: selectedService.id,
        status: 'booked',
        createdAt: serverTimestamp(),
      });

      batch.set(doc(db, 'bookings', slotId), {
        reference,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        zoneId: selectedZone.id,
        zoneName: selectedZone.name,
        basePrice,
        travelFee,
        totalPrice: finalTotal,
        durationMin: selectedService.durationMin,
        date: dateISO,
        time: selectedTime,
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        addressDetails: trimmedAddress,
        styleNote: trimmedNote,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      const receipt: BookingRecord = {
        id: slotId,
        reference,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        zoneId: selectedZone.id,
        zoneName: selectedZone.name,
        basePrice,
        travelFee,
        totalPrice: finalTotal,
        durationMin: selectedService.durationMin,
        date: dateISO,
        time: selectedTime,
        customerName: trimmedName,
        customerPhone: trimmedPhone,
        addressDetails: trimmedAddress,
        styleNote: trimmedNote,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      onReceiptSaved(receipt);
      setBookedTimes((prev) => new Set(prev).add(selectedTime));
      setConfirmed(receipt);
      setSelectedTime('');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
        // Likely collided with an existing slot doc created simultaneously
        await loadTakenSlots(dateISO);
        setErrorMessage(
          'That slot may have just been taken by another client. Availability has been refreshed — please pick an open time.',
        );
      } else {
        setErrorMessage('Could not save your booking right now. Please try again or tap WhatsApp below.');
      }
      handleFirestoreError(error, OperationType.WRITE, `bookings/${slotId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="book" className="border-t border-[#D8D0C0] bg-[#FBF9F4] py-14 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left column: Barber identity, Hours & Saved Receipts */}
          <div id="hours" className="space-y-9 lg:col-span-5">
            <div className="flex items-center gap-4 border-b border-[#D8D0C0] pb-6">
              <img
                src={BARBER_AVATAR_SRC}
                alt={BARBER_NAME}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full border border-[#D8D0C0] object-cover shrink-0"
              />
              <div>
                <p className="font-mono text-[11px] tracking-[0.1em] text-[#8E6614]">
                  YOUR BARBER
                </p>
                <h2 className="font-display text-3xl font-semibold leading-tight text-[#11100E]">
                  {BARBER_NAME}
                </h2>
                <p className="text-xs text-[#585247]">
                  Home service · Langtang North only
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[#585247]">
              <p>
                Every cut is brought straight to your home or compound inside Langtang North LGA with clean, sanitized clippers and sharp razor detailing.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={TEL_HREF}
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-[#11100E] px-4 py-2 text-xs font-medium text-[#11100E] transition-colors hover:bg-[#11100E] hover:text-white"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {WHATSAPP_DISPLAY}
                </a>
                <a
                  href="https://wa.me/2349160070559"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-[#D8D0C0] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#11100E] transition-colors hover:border-[#11100E]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#8E6614]" aria-hidden="true" />
                  WhatsApp Selbol
                </a>
              </div>
            </div>

            {/* Weekly Hours — Mon to Sat, Closed Sundays */}
            <div className="border-t border-[#D8D0C0] pt-2">
              <p className="mb-3 font-mono text-[11px] tracking-[0.12em] text-[#6E675A]">
                WEEKLY SCHEDULE · EVERY DAY EXCEPT SUNDAY
              </p>
              {SHOP_HOURS.map((row) => {
                const isToday = row.weekdayIndex === todayWeekday;
                return (
                  <div
                    key={row.day}
                    className={`flex items-center justify-between border-b border-[#E5DFD0] py-2.5 text-sm ${
                      isToday ? 'font-semibold text-[#11100E]' : 'text-[#585247]'
                    }`}
                  >
                    <span>
                      {row.day}
                      {isToday && (
                        <span className="ml-2 text-xs font-normal text-[#8E6614]">
                          Today
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      {row.closed
                        ? 'Closed'
                        : `${formatTime12h(row.open)} – ${formatTime12h(row.close)}`}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Client's own local booking receipts */}
            {receipts.length > 0 && (
              <div className="border-t border-[#D8D0C0] pt-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold text-[#11100E]">
                    Your Recent Receipts
                  </h3>
                  <span className="font-mono text-xs text-[#6E675A] tabular-nums">
                    {receipts.length}
                  </span>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {receipts.slice(0, 3).map((item) => (
                    <li
                      key={item.reference}
                      className="flex items-center justify-between gap-3 border border-[#D8D0C0] bg-[#FFFFFF] px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-[#8E6614]">
                          {item.reference} · {formatDisplayDate(item.date)}
                        </p>
                        <p className="truncate font-medium text-[#11100E]">
                          {item.serviceName} · {formatTime12h(item.time)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopySummary(item)}
                        aria-label={`Copy booking ${item.reference}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#D8D0C0] text-[#585247] hover:border-[#11100E] hover:text-[#11100E]"
                      >
                        {copiedRef === item.reference ? (
                          <Check className="h-3.5 w-3.5 text-[#8E6614]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right column: Online Booking Form */}
          <div className="lg:col-span-7">
            <div className="border border-[#D8D0C0] bg-[#FFFFFF] p-6 sm:p-10">
              {confirmed ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center bg-[#11100E] text-[#B5841F]">
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.12em] text-[#8E6614]">
                        SLOT LOCKED ONLINE
                      </p>
                      <h3 className="font-display text-3xl font-semibold text-[#11100E]">
                        Appointment Secured
                      </h3>
                    </div>
                  </div>

                  <div className="bg-[#11100E] p-6 text-[#F5F1E8]">
                    <div className="flex items-center justify-between border-b border-[#2E2B26] pb-3.5">
                      <span className="text-xs text-[#A8A092]">Reference</span>
                      <span className="font-mono text-base font-medium text-[#B5841F] tabular-nums">
                        {confirmed.reference}
                      </span>
                    </div>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#A8A092]">Service</dt>
                        <dd className="text-right font-medium text-white">
                          {confirmed.serviceName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#A8A092]">Location</dt>
                        <dd className="text-right text-white">
                          {confirmed.zoneName} · {confirmed.addressDetails}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#A8A092]">When</dt>
                        <dd className="text-right font-mono text-xs text-white tabular-nums">
                          {formatDisplayDate(confirmed.date)} · {formatTime12h(confirmed.time)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#A8A092]">Client</dt>
                        <dd className="text-right text-white">
                          {confirmed.customerName} · {confirmed.customerPhone}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-[#2E2B26] pt-3">
                        <dt className="text-[#A8A092]">
                          Total ({formatNaira(confirmed.basePrice)} + {formatNaira(confirmed.travelFee)} trip)
                        </dt>
                        <dd className="font-display text-2xl font-semibold text-[#B5841F] tabular-nums">
                          {formatNaira(confirmed.totalPrice)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="text-xs leading-relaxed text-[#585247]">
                    Your slot is reserved online so no one else can double-book it. Tap below to send the booking straight to {BARBER_NAME} on WhatsApp for fast directions confirmation.
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppBookingUrl(confirmed)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[#11100E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#B5841F] hover:text-[#11100E]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Send on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopySummary(confirmed)}
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[#11100E] px-5 py-2.5 text-sm font-medium text-[#11100E] hover:bg-[#F5F1E8]"
                    >
                      {copiedRef === confirmed.reference ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copy Summary
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmed(null);
                        setErrorMessage('');
                      }}
                      className="inline-flex min-h-[44px] items-center whitespace-nowrap px-3 py-2.5 text-xs font-medium text-[#585247] underline underline-offset-4 hover:text-[#11100E]"
                    >
                      Book another time
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="border-b border-[#D8D0C0] pb-5">
                    <p className="font-mono text-[11px] tracking-[0.12em] text-[#8E6614]">
                      ONLINE BOOKING · LANGTANG NORTH ONLY
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#11100E]">
                      Book a Home-Service Cut
                    </h3>
                  </div>

                  {/* Step 1: Service + Area */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-service"
                        className="block text-xs font-medium text-[#11100E]"
                      >
                        1. Select Service
                      </label>
                      <select
                        id="booking-service"
                        value={selectedServiceId}
                        onChange={(e) => onServiceChange(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3 py-2.5 text-sm text-[#11100E] focus:border-[#11100E]"
                      >
                        {SERVICES.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name} — {formatNaira(service.basePrice)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-zone"
                        className="flex items-center gap-1 text-xs font-medium text-[#11100E]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#8E6614]" aria-hidden="true" />
                        2. Your Area in Langtang North
                      </label>
                      <select
                        id="booking-zone"
                        value={selectedZoneId}
                        onChange={(e) => onZoneChange(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3 py-2.5 text-sm text-[#11100E] focus:border-[#11100E]"
                      >
                        {LOCATION_ZONES.map((zone) => (
                          <option key={zone.id} value={zone.id}>
                            {zone.name}{' '}
                            {zone.travelFee === 0
                              ? '(Base rate)'
                              : `(+${formatNaira(zone.travelFee)} trip)`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Street / Landmark */}
                  <div>
                    <label
                      htmlFor="booking-address"
                      className="block text-xs font-medium text-[#11100E]"
                    >
                      House, Street, or Landmark (Langtang North)
                    </label>
                    <input
                      id="booking-address"
                      type="text"
                      maxLength={FIELD_LIMITS.addressMax}
                      placeholder="e.g., Behind Central Market, white gate near Junction"
                      value={addressDetails}
                      onChange={(e) => setAddressDetails(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#11100E] placeholder:text-[#8E8677] focus:border-[#11100E]"
                    />
                  </div>

                  {/* Date picker */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="booking-date"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#11100E]"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#8E6614]" aria-hidden="true" />
                        3. Preferred Date
                      </label>
                      <span className="text-xs text-[#6E675A]">Closed Sundays</span>
                    </div>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayISO}
                      value={dateISO}
                      onChange={(e) => setDateISO(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3.5 py-2.5 font-mono text-sm text-[#11100E] tabular-nums focus:border-[#11100E]"
                    />
                  </div>

                  {/* Live time slots */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-[#11100E]">
                        <Clock className="h-3.5 w-3.5 text-[#8E6614]" aria-hidden="true" />
                        4. Available Time Slots
                      </span>
                      <span className="font-mono text-[11px] text-[#6E675A] tabular-nums">
                        {isClosedSunday
                          ? 'Closed'
                          : loadingSlots
                            ? 'Checking…'
                            : `${availableSlots.filter((t) => !bookedTimes.has(t)).length} open`}
                      </span>
                    </div>

                    {slotsError && (
                      <p className="mt-2 text-xs text-[#991B1B]">{slotsError}</p>
                    )}

                    {isClosedSunday ? (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C0] bg-[#F5F1E8] p-4 text-sm text-[#585247]">
                        <span>Selbol is off on Sundays. Pick Monday through Saturday.</span>
                        <button
                          type="button"
                          onClick={() => setDateISO(getNextOpenDateISO())}
                          className="whitespace-nowrap border border-[#11100E] px-3 py-1.5 text-xs font-medium text-[#11100E] hover:bg-[#11100E] hover:text-white"
                        >
                          Next open day
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {availableSlots.map((slot) => {
                          const isTaken = bookedTimes.has(slot);
                          const isSelected = selectedTime === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isTaken || loadingSlots}
                              onClick={() => {
                                setSelectedTime(slot);
                                setErrorMessage('');
                              }}
                              className={`min-h-[42px] whitespace-nowrap border px-2 py-2 font-mono text-xs tabular-nums transition-colors ${
                                isTaken
                                  ? 'cursor-not-allowed border-[#E5DFD0] bg-[#ECE6D9] text-[#9A9282] line-through'
                                  : isSelected
                                    ? 'border-[#11100E] bg-[#11100E] font-medium text-[#B5841F]'
                                    : 'border-[#CFC7B7] bg-[#FBF9F4] text-[#11100E] hover:border-[#11100E]'
                              }`}
                            >
                              {isTaken ? 'Booked' : formatTime12h(slot)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Contact details */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-[#11100E]"
                      >
                        5. Full Name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        autoComplete="name"
                        maxLength={FIELD_LIMITS.nameMax}
                        placeholder="Your full name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#11100E] placeholder:text-[#8E8677] focus:border-[#11100E]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-medium text-[#11100E]"
                      >
                        Phone / WhatsApp
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={FIELD_LIMITS.phoneMax}
                        placeholder="080... or +234..."
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#11100E] placeholder:text-[#8E8677] focus:border-[#11100E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-note"
                      className="block text-xs font-medium text-[#11100E]"
                    >
                      Cut Style Note <span className="font-normal text-[#6E675A]">(Optional)</span>
                    </label>
                    <textarea
                      id="booking-note"
                      rows={2}
                      maxLength={FIELD_LIMITS.styleNoteMax}
                      placeholder="e.g., Mid skin fade, sharp front line, keep top full"
                      value={styleNote}
                      onChange={(e) => setStyleNote(e.target.value)}
                      className="mt-1.5 w-full border border-[#CFC7B7] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#11100E] placeholder:text-[#8E8677] focus:border-[#11100E]"
                    />
                  </div>

                  {errorMessage && (
                    <p
                      role="alert"
                      className="border border-[#991B1B]/30 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
                    >
                      {errorMessage}
                    </p>
                  )}

                  {/* Price summary + submit */}
                  <div className="flex flex-col gap-4 border-t border-[#D8D0C0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-[11px] text-[#6E675A] tabular-nums">
                        {formatNaira(selectedService.basePrice)} cut +{' '}
                        {formatNaira(selectedZone.travelFee)} ({selectedZone.name})
                      </p>
                      <p className="font-display text-3xl font-semibold text-[#11100E] tabular-nums">
                        {formatNaira(totalPrice)}
                        <span className="ml-2 font-mono text-xs font-normal text-[#585247]">
                          {selectedService.durationMin} min
                        </span>
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || isClosedSunday}
                      className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap bg-[#11100E] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B5841F] hover:text-[#11100E] disabled:opacity-50"
                    >
                      {submitting ? 'Securing slot…' : 'Secure Appointment'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
