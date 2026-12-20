# Security Specification — Cochin Navadharsan

## 1. Data Invariants
- Every Firestore document ID must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- `/bookings` contains client PII (`clientEmail`, `clientPhone`). Only verified admins (`jishnusjv85@gmail.com` or UID in `/admins`) or the verified authenticated submitter (`ownerId == request.auth.uid`) may read or list booking documents.
- Unauthenticated public event inquiries may only create a `/bookings` document with `status == 'inquiry'`, `ownerId == 'public'`, `adminNotes == ''`, and server timestamps `createdAt == request.time`, `updatedAt == request.time`.
- Terminal booking statuses (`completed`, `cancelled`) cannot be modified by non-admins.
- `/rehearsals` is internal troupe scheduling data — read, list, create, update, and delete are strictly restricted to verified admins.
- `/songs`, `/gallery`, and `/members` are public showcase collections (zero private PII) — anyone may read/list them; only verified admins may create, update, or delete.
- `/admins/{userId}` cannot be written from the client SDK to prevent privilege escalation.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read of `/bookings`**: Anonymous GET/LIST attempting to scrape client phone numbers and emails.
2. **Spoofed admin email**: Token with `email: 'jishnusjv85@gmail.com'` and `email_verified: false` reading `/bookings` or writing `/songs`.
3. **Self-assigned admin role**: Authenticated user creating `/admins/{ownUid}` to escalate privileges.
4. **Public booking status shortcut**: Unauthenticated visitor creating a `/bookings` doc with `status: 'confirmed'`.
5. **Shadow field injection on booking**: Creating a booking with an extra ghost key `{ isVerified: true }`.
6. **Fake timestamp injection**: Creating a song or booking with a client-supplied past/future `createdAt` instead of `request.time`.
7. **Owner ID spoofing**: Authenticated non-admin creating a booking with `ownerId: 'other-user-uid'`.
8. **Cross-user booking read**: User A calling `get` or `list` on User B's `/bookings` document.
9. **Resource poisoning (oversized ID)**: Creating a document with a 500-character ID or invalid characters (`../../bad`).
10. **Unbounded array injection on rehearsal**: Creating a rehearsal with 25 entries in `songIds` (cap is 15) or non-string first element.
11. **Non-admin catalog mutation**: Verified non-admin user creating, updating, or deleting `/songs`, `/gallery`, or `/members`.
12. **Terminal state overwrite**: Non-admin attempting to update a booking once `status == 'completed'` or `status == 'cancelled'`.
