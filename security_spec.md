# Sin Cut Firestore Security Specification

## 1. Data Invariants
1. **Atomic Slot Locking**: A `/slots/{slotId}` document and its matching `/bookings/{bookingId}` document (where `slotId == bookingId == YYYY-MM-DD_HHMM`) MUST be created atomically in the same batch (`existsAfter`). Neither can be created orphaned.
2. **PII Isolation**: Client contact details (`customerName`, `customerPhone`, `addressDetails`) live exclusively in `/bookings/{bookingId}`. Only a verified administrator (`isAdmin()`) may read, list, update, or delete `/bookings/{bookingId}`.
3. **Price Integrity**: `totalPrice` must strictly equal `basePrice + travelFee`, with non-negative integer bounds preventing manipulation.
4. **Initial Status & Terminal Lock**: All newly created bookings must start with `status == 'pending'`. Once a booking reaches `'completed'` or `'cancelled'`, non-admin updates are impossible and terminal locks prevent accidental state reversal.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal server `request.time`. `createdAt` is immutable on update.
6. **Strict Schema Enforcement**: Shadow fields, oversized strings, malformed IDs, and invalid date/time strings are rejected on every write.
7. **Admin Verification**: Bootstrapped admin email (`nansohkingsley1@gmail.com`) is accepted ONLY when `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Booking Create**: Valid booking + `isApproved: true` -> DENIED (`hasOnly`).
2. **Shadow Field Injection on Slot Create**: Valid slot + `phone: "+234000"` -> DENIED (`hasOnly`).
3. **PII Scraping List**: Unauthenticated or non-admin user runs `list` on `/bookings` -> DENIED (`isAdmin()`).
4. **PII Single-Doc Read**: Non-admin authenticated user calls `get` on `/bookings/2026-12-28_0900` -> DENIED (`isAdmin()`).
5. **Price Tampering**: Booking with `basePrice: 3000, travelFee: 500, totalPrice: 0` -> DENIED.
6. **Initial Status Bypass**: Booking created with `status: 'confirmed'` -> DENIED.
7. **Orphaned Slot Create**: Creating `/slots/2026-12-28_1000` without matching `/bookings/2026-12-28_1000` in batch -> DENIED (`existsAfter`).
8. **Orphaned Booking Create**: Creating `/bookings/2026-12-28_1000` without matching `/slots/2026-12-28_1000` in batch -> DENIED (`existsAfter`).
9. **ID Poisoning**: Document ID of 200 characters or invalid symbols (`../bad$id`) -> DENIED (`isValidId`).
10. **Spoofed Unverified Email**: Auth token has `email: "nansohkingsley1@gmail.com"` and `email_verified: false` -> DENIED.
11. **Forged Timestamp**: Create payload supplies client `new Date()` instead of `serverTimestamp()` -> DENIED (`== request.time`).
12. **Terminal State Reversal / Value Poisoning**: Updating `status` to `"hacked"` or modifying `customerPhone` after booking creation -> DENIED (`isValidBooking` + `affectedKeys().hasOnly(['status', 'updatedAt'])`).
