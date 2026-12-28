import { useEffect, useMemo, useState } from 'react';
import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  updateDoc,
} from 'firebase/firestore';
import { Check, LogOut, MessageCircle, Phone, X } from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  formatDisplayDate,
  formatNaira,
  formatTime12h,
  normalizeClientPhoneWhatsApp,
  type BookingRecord,
  type BookingStatus,
} from '../data/shop';

interface AdminBookingsModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
}

const STATUS_TABS: { id: 'all' | BookingStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function AdminBookingsModal({
  open,
  onClose,
  user,
  authReady,
}: AdminBookingsModalProps) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [authError, setAuthError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const isAdminUser = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL,
  );

  useEffect(() => {
    if (!open || !authReady || !isAdminUser) {
      setBookings([]);
      return;
    }

    setLoading(true);
    const path = 'bookings';
    const q = query(
      collection(db, path),
      where('status', 'in', ['pending', 'confirmed', 'completed', 'cancelled']),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: (BookingRecord & { _sortMs: number })[] = snapshot.docs.map((snap) => {
          const d = snap.data();
          const ts = d.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: snap.id,
            reference: String(d.reference ?? ''),
            serviceId: String(d.serviceId ?? ''),
            serviceName: String(d.serviceName ?? ''),
            zoneId: String(d.zoneId ?? ''),
            zoneName: String(d.zoneName ?? ''),
            basePrice: Number(d.basePrice ?? 0),
            travelFee: Number(d.travelFee ?? 0),
            totalPrice: Number(d.totalPrice ?? 0),
            durationMin: Number(d.durationMin ?? 30),
            date: String(d.date ?? ''),
            time: String(d.time ?? ''),
            customerName: String(d.customerName ?? ''),
            customerPhone: String(d.customerPhone ?? ''),
            addressDetails: String(d.addressDetails ?? ''),
            styleNote: String(d.styleNote ?? ''),
            status: (d.status as BookingStatus) ?? 'pending',
            _sortMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : 0,
          };
        });
        items.sort((a, b) => b._sortMs - a._sortMs);
        setBookings(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [open, authReady, isAdminUser]);

  const filtered = useMemo(() => {
    if (filter === 'all') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to sign in with Google.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleUpdateStatus = async (booking: BookingRecord, nextStatus: BookingStatus) => {
    setBusyId(booking.id);
    try {
      if (nextStatus === 'cancelled') {
        // Atomically mark booking cancelled and release the slot lock
        const batch = writeBatch(db);
        batch.update(doc(db, 'bookings', booking.id), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        batch.delete(doc(db, 'slots', booking.id));
        await batch.commit();
      } else {
        await updateDoc(doc(db, 'bookings', booking.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    } finally {
      setBusyId(null);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Barber bookings dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col border border-[#D8D0C0] bg-[#F5F1E8] text-[#11100E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D8D0C0] bg-[#FBF9F4] px-6 py-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#8E6614]">
              SIN CUT ADMIN
            </p>
            <h2 className="font-display text-2xl font-semibold">
              Home-Service Appointments
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D0C0] px-3 py-1.5 text-xs font-medium text-[#585247] hover:border-[#11100E] hover:text-[#11100E]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dashboard"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C0] text-[#11100E] hover:border-[#11100E]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!user ? (
            <div className="mx-auto max-w-sm py-12 text-center">
              <p className="text-sm leading-relaxed text-[#585247]">
                Sign in with the shop owner Google account to view client addresses, confirm bookings, and reopen cancelled slots.
              </p>
              {authError && (
                <p className="mt-4 border border-[#991B1B]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#11100E] px-6 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#B5841F] hover:text-[#11100E]"
              >
                Sign in with Google
              </button>
            </div>
          ) : !isAdminUser ? (
            <div className="mx-auto max-w-md py-12 text-center">
              <h3 className="font-display text-2xl font-semibold text-[#11100E]">
                Access restricted
              </h3>
              <p className="mt-2 text-sm text-[#585247]">
                Signed in as <span className="font-medium">{user.email}</span>. Only the authorized Sin Cut barber account can view client contact records.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-6 min-h-[42px] border border-[#11100E] px-5 py-2 text-xs font-medium text-[#11100E] hover:bg-[#11100E] hover:text-white"
              >
                Switch account
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D0C0] pb-4">
                <div className="flex flex-wrap gap-1 border border-[#D8D0C0] bg-[#ECE6D9] p-1">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors ${
                        filter === tab.id
                          ? 'bg-[#11100E] text-white'
                          : 'text-[#585247] hover:text-[#11100E]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-xs text-[#585247] tabular-nums">
                  {filtered.length} shown
                </span>
              </div>

              {loading ? (
                <p className="py-10 text-center text-sm text-[#585247]">
                  Loading appointments…
                </p>
              ) : filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#585247]">
                  No bookings in this view yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#D8D0C0] border border-[#D8D0C0] bg-[#FBF9F4]">
                  {filtered.map((item) => {
                    const waDigits = normalizeClientPhoneWhatsApp(item.customerPhone);
                    const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                      `Hello ${item.customerName}, this is Selbol from Sin Cut confirming your ${item.serviceName} (${item.reference}) on ${formatDisplayDate(item.date)} at ${formatTime12h(item.time)}.`,
                    )}`;
                    const isTerminal =
                      item.status === 'completed' || item.status === 'cancelled';

                    return (
                      <li key={item.id} className="p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#585247]">
                              <span className="font-mono font-medium text-[#8E6614]">
                                {item.reference}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="uppercase tracking-wider font-medium text-[#11100E]">
                                {item.status}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatDisplayDate(item.date)} at {formatTime12h(item.time)}
                              </span>
                            </div>

                            <h3 className="font-display text-2xl font-medium text-[#11100E]">
                              {item.customerName} — {item.serviceName}
                            </h3>

                            <p className="text-sm text-[#585247]">
                              <span className="font-medium text-[#11100E]">{item.zoneName}:</span>{' '}
                              {item.addressDetails}
                            </p>

                            <p className="font-mono text-xs text-[#585247] tabular-nums">
                              {item.customerPhone} · Total {formatNaira(item.totalPrice)} (cut {formatNaira(item.basePrice)} + trip {formatNaira(item.travelFee)})
                            </p>

                            {item.styleNote && (
                              <p className="text-xs italic text-[#585247]">
                                Note: {item.styleNote}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                            <a
                              href={`tel:${item.customerPhone}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D0C0] bg-white px-3 py-1.5 text-xs font-medium text-[#11100E] hover:border-[#11100E]"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              Call
                            </a>
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D0C0] bg-white px-3 py-1.5 text-xs font-medium text-[#11100E] hover:border-[#11100E]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              WhatsApp
                            </a>

                            {!isTerminal && item.status === 'pending' && (
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleUpdateStatus(item, 'confirmed')}
                                className="inline-flex min-h-[38px] items-center gap-1 bg-[#11100E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B5841F] hover:text-[#11100E] disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Confirm
                              </button>
                            )}

                            {!isTerminal && (
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleUpdateStatus(item, 'completed')}
                                className="inline-flex min-h-[38px] items-center border border-[#11100E] px-3 py-1.5 text-xs font-medium text-[#11100E] hover:bg-[#11100E] hover:text-white disabled:opacity-50"
                              >
                                Mark Done
                              </button>
                            )}

                            {!isTerminal && (
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleUpdateStatus(item, 'cancelled')}
                                className="inline-flex min-h-[38px] items-center border border-[#991B1B]/40 px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B] hover:text-white disabled:opacity-50"
                              >
                                Cancel & Free Slot
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
