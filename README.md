# JEEROT

> Rot your screen time, not your rank.

A mobile-first waitlist site for **JEEROT** — short, animated 9:16 JEE concept videos built around one idea and one quick check right after.

---

## What's Inside

- **Interactive hero card stack** — Looping stack of 9:16 cards with peeking edges. Tap, swipe left, or press `Enter` / `Space` to advance with a 300ms springy exit (or a quick fade under reduced motion). Uses live teaser videos with a separate muted play button, falling back to three labelled placeholders when fewer than two exist.
- **Notebook-style landing page** — Left-aligned hero, ruled notebook problem section with a handwritten margin note, an interactive worked Physics example, a horizontal teaser swipe strip with subject filters (`All`, `Physics`, `Chemistry`, `Maths`), pricing banner, waitlist form, and FAQ.
- **Duplicate-safe waitlist** — Collects email, target JEE year (`2026`–`2029`), and consent. Emails are hashed with SHA-256 as the Firestore document ID, and security rules reject updates so duplicates are blocked without exposing signups to visitors.
- **Admin dashboard (`/admin`)** — Google Sign-In restricted to the configured admin email to add, edit, or delete YouTube teaser videos and view, search, filter, delete, or export waitlist signups as CSV.

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4, Bricolage Grotesque, Inter, Caveat |
| Icons | Lucide React |
| Backend | Firebase Firestore & Google Authentication |

---

## Getting Started

```bash
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

### Common Commands

```bash
npm run build                                                       # Production build
npm run lint                                                        # TypeScript check
npx tsx --test src/utils/validation.test.ts src/utils/heroDeck.test.ts  # Unit tests
npx eslint firestore.rules                                          # Security rules lint
```

---

## Configuration

- **Branding, copy, FAQ & admin email** — Edit `src/config/site.ts`.
- **Firebase config** — Configured in `firebase-applet-config.json`.
- **Database rules** — Enforced in `firestore.rules` (visitors can submit to `/waitlist` and read `/teasers`; only the verified admin email can manage teasers or read/export signups).

---

## Project Structure

```text
├── firestore.rules
├── firebase-blueprint.json
├── index.html
└── src/
    ├── App.tsx
    ├── index.css
    ├── config/site.ts
    ├── contexts/AuthContext.tsx
    ├── lib/firebase.ts
    ├── services/firestoreService.ts
    ├── utils/
    │   ├── heroDeck.ts
    │   ├── heroDeck.test.ts
    │   ├── validation.ts
    │   └── validation.test.ts
    └── components/
        ├── HeroSection.tsx
        ├── HeroCardStack.tsx
        ├── ProblemSection.tsx
        ├── HowItWorksSection.tsx
        ├── TeasersSection.tsx
        ├── PricingSection.tsx
        ├── WaitlistSection.tsx
        ├── FaqSection.tsx
        ├── AdminPage.tsx
        ├── AdminTeasersPanel.tsx
        └── AdminWaitlistPanel.tsx
```

---

<sub>Independent platform, not affiliated with NTA or the IITs.</sub>
