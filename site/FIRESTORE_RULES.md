> **Superseded (Dec 2026) — do not publish the rules below.** Admin-by-`profiles.role` lets any user make themselves admin, because profiles are owner-writable. Use the repo-root `firestore.rules` (admins/{uid} + verified email) and see `docs/AUTH.md`.

# ReelMela — Firestore Security Rules

Deploy these rules in the Firebase Console → Firestore Database → Rules.

They enforce that **only users whose `profiles/<uid>` doc has `role === 'admin'`** can read/write admin collections. Client-side admin login is a UX convenience; these rules are the real protection.

## Rules file (`firestore.rules`)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    /* ---------- Helper: is the requester an admin? ---------- */
    function isAdmin() {
      return request.auth != null
          && exists(/databases/$(database)/documents/profiles/$(request.auth.uid))
          && get(/databases/$(database)/documents/profiles/$(request.auth.uid)).data.role == 'admin';
    }

    function isOwnerOrAdmin(uidField) {
      return request.auth != null
          && (request.auth.uid == resource.data[uidField]
              || isAdmin());
    }

    /* ---------- Public reads ---------- */
    match /events/{eventId} {
      allow read: if true;                                   // anyone can see events
      allow create, update, delete: if isAdmin();            // only admins can change events
    }

    match /profiles/{userId} {
      allow read: if true;                                   // public profiles
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null
          && (request.auth.uid == userId || isAdmin());      // owner or admin can edit
      allow delete: if isAdmin();                            // only admins can delete
    }

    match /waitlist/{docId} {
      allow create: if true;                                 // anyone can join waitlist
      allow read, update, delete: if isAdmin();              // only admins can read/manage waitlist
    }

    match /payouts/{docId} {
      allow create: if request.auth != null;                 // signed-in users can request payout
      allow read, update: if isAdmin();                      // only admins can read/approve payouts
      allow delete: if isAdmin();
    }

    match /reports/{docId} {
      allow create: if request.auth != null;                 // signed-in users can report
      allow read, update, delete: if isAdmin();              // only admins can manage reports
    }

    match /clips/{clipId} {
      allow read: if true;                                   // public clips
      allow create: if request.auth != null;                 // signed-in users can upload
      allow update, delete: if isOwnerOrAdmin('userId') || isAdmin();
    }

    /* ---------- Default: deny everything else ---------- */
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## What the rules protect

| Collection | Who can read | Who can write | Notes |
|------------|--------------|---------------|-------|
| `events` | Anyone | Admins only | Public event listings, admin approves/rejects |
| `profiles` | Anyone | Owner or Admin | Public profiles; admin can block/role-change |
| `waitlist` | Admins only | Anyone (create) | Waitlist sign-ups are private to admins |
| `payouts` | Admins only | Signed-in users (create) | Withdrawal requests; admin approves/pays |
| `reports` | Admins only | Signed-in users (create) | Reports/flags; admin reviews |
| `clips` | Anyone | Owner or Admin | User-uploaded clips; admin can moderate |

## How to set an admin

1. User signs in via `auth.html` or `admin-login.html` (Google or email/password).
2. In Firestore, create/update their `profiles/<uid>` doc:
   ```json
   { "role": "admin", "email": "admin.reelmela.overc.in", "name": "Admin" }
   ```
3. Or via the admin dashboard Settings tab ("Add admin").

## Fallback admin emails

If Firestore is unreachable, the client falls back to this hardcoded list:
```
admin.reelmela.overc.in
```
This is only for the UI gate; Firestore rules still require the `role === 'admin'` check.

## Deploy

Firebase Console → Firestore Database → Rules → paste → Publish.

Or via Firebase CLI:
```bash
firebase deploy --only firestore:rules
```
