/**
 * Verification specification covering the Dirty Dozen adversarial payloads
 * against firestore.rules for Sin Cut's home-service booking system.
 *
 * Run with @firebase/rules-unit-testing against the Firestore emulator.
 */

export const DIRTY_DOZEN_CASES = [
  { name: 'Shadow field on booking create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field (PII) on slot create', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated list on bookings', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin get on booking PII', expected: 'PERMISSION_DENIED' },
  { name: 'Tampered totalPrice != basePrice + travelFee', expected: 'PERMISSION_DENIED' },
  { name: 'Booking created with status confirmed', expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned slot without matching booking', expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned booking without matching slot', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized or invalid slotId format', expected: 'PERMISSION_DENIED' },
  { name: 'Admin email with email_verified = false', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', expected: 'PERMISSION_DENIED' },
  { name: 'Value poisoning or update after terminal state', expected: 'PERMISSION_DENIED' },
] as const;
