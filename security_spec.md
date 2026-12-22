# JEEROT Firestore Security Specification

## 1. Data Invariants
1. **Waitlist PII Isolation**: Visitors (unauthenticated or non-admin signed-in users) can NEVER `get`, `list`, `update`, or `delete` `/waitlist/{emailKey}` documents. Only the verified admin (`bansaldarshan07@gmail.com` with `email_verified == true` or UID in `/admins`) can read, list, or delete waitlist signups.
2. **Waitlist Duplicate Blocking**: Each waitlist document ID `emailKey` is the lowercase SHA-256 hex digest of the normalized email address. `allow create` runs only for non-existent documents; `allow update` is always `false`. Re-submitting an existing email hits `update` and is rejected.
3. **Waitlist Payload Integrity**: On create, `consent` must be strictly `true`, `email` must match a strict email regex and length `5..254`, `targetYear` must be in `['2026', '2027', '2028', '2029']`, `createdAt` must equal `request.time`, and only allowlisted keys are permitted.
4. **Teaser Public Read / Admin Write**: `/teasers/{teaserId}` allows public `get` and `list` bounded to valid subjects (`['Physics', 'Chemistry', 'Maths']`). `create`, `update`, and `delete` require `isAdmin()`.
5. **Teaser Immutability & Schema**: On create, `createdBy == request.auth.uid`, `createdAt == request.time`, `updatedAt == request.time`. On update, `createdBy` and `createdAt` remain unchanged, `updatedAt == request.time`, and `youtubeId` must be an exact 11-char YouTube ID.
6. **Admins Collection Lock**: `/admins/{adminId}` denies all client reads and writes to prevent privilege escalation or enumeration.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Waitlist Read Scraping (Unauth)**: Unauthenticated `list /waitlist` -> `PERMISSION_DENIED`.
2. **Waitlist Read Scraping (Non-Admin User)**: Signed-in non-admin `get /waitlist/{id}` -> `PERMISSION_DENIED`.
3. **Waitlist Duplicate Overwrite**: Creating `/waitlist/{existingHash}` again (evaluated as `update`) -> `PERMISSION_DENIED`.
4. **Waitlist Missing Consent**: Create with `consent: false` -> `PERMISSION_DENIED`.
5. **Waitlist Ghost Field Injection**: Create with extra field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. **Waitlist Spoofed Timestamp**: Create with client timestamp `createdAt: 2020-01-01` -> `PERMISSION_DENIED`.
7. **Waitlist Invalid Year**: Create with `targetYear: "2099"` -> `PERMISSION_DENIED`.
8. **Waitlist ID Poisoning**: Create with 200-character or punctuation-filled `emailKey` -> `PERMISSION_DENIED`.
9. **Teaser Non-Admin Create**: Signed-in student attempts `create /teasers/abc` -> `PERMISSION_DENIED`.
10. **Email Spoofing Attack**: Auth token has `email: 'bansaldarshan07@gmail.com'` but `email_verified: false` -> `PERMISSION_DENIED`.
11. **Teaser Shadow Update**: Admin update with extra ghost field `{ featuredRank: 1 }` -> `PERMISSION_DENIED`.
12. **Teaser Value Poisoning**: Admin update setting `youtubeId` to `"javascript:alert(1)"` -> `PERMISSION_DENIED`.
