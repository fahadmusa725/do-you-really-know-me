# Do You Really Know Me

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Payload CMS](https://img.shields.io/badge/Payload_CMS-3-blueviolet)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-latest-47A248?logo=mongodb)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0055?logo=framer)

**Live demo:** _https://your-deployment-url-here.com_

---

## Overview

A personal quiz web app where your friends test how well they know you. Users scratch off a mask to reveal your face, sign in, guess a percentage of how well they think they know you, pick a difficulty level, answer 10–20 questions, and see their score compared to their guess — with confetti for top scores and a laugh track for the worst.

---

## Features

- **Scratch-to-reveal landing** — canvas-based drag/touch eraser; redirects automatically when 60% uncovered
- **Auth** — Payload CMS built-in auth (email + password), login and sign-up in one animated form
- **Four-step quiz flow** — guess percentage → difficulty → one question at a time → result
- **Three difficulty levels** — Easy (10 q), Medium (15 q), Hard (20 q, all shuffled)
- **Server-side scoring** — `correctIndex` is never sent to the browser; answers are validated and scored on the server
- **Result screen** — correct / wrong counts, score %, comparison to guess, contextual message
- **Confetti celebration** — `canvas-confetti` multi-burst firecracker when score > 90%
- **Laugh track** — plays `public/sounds/laugh.mp3` when score < 20% (safe, no crash on missing file)
- **Payload Admin panel** — edit questions, view attempts at `/admin`
- **Seed script** — 20 placeholder questions inserted with `npm run seed` (edit in admin panel)
- **Responsive** — works on phones and desktops

---

## Screenshots

> Screenshots show seeded demo data from the seed script.

<table>
  <tr>
    <td align="center"><b>Landing (mask)</b></td>
    <td align="center"><b>Quiz (question)</b></td>
    <td align="center"><b>Result</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="Landing page" width="260"/></td>
    <td><img src="docs/screenshots/quiz.png" alt="Quiz question" width="260"/></td>
    <td><img src="docs/screenshots/result.png" alt="Result screen" width="260"/></td>
  </tr>
  <tr>
    <td align="center"><b>Admin panel</b></td>
    <td align="center"><b>Dark mode</b></td>
    <td align="center"><b>Phone view</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/admin.png" alt="Payload admin" width="260"/></td>
    <td><img src="docs/screenshots/dark.png" alt="Dark mode" width="260"/></td>
    <td><img src="docs/screenshots/phone.png" alt="Phone view" width="260"/></td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| CMS / API | Payload CMS 3 |
| Database | MongoDB (via `@payloadcms/db-mongodb`) |
| Language | TypeScript 5 |
| Animations | Framer Motion 11 |
| Confetti | canvas-confetti |
| Styling | Plain CSS-in-JS (inline styles) — theme it yourself |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A running MongoDB instance (local or Atlas)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in values
cp .env.example .env
# Edit .env — set DATABASE_URI, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL

# 3. Run the development server
npm run dev

# 4. (Optional) Seed 20 placeholder questions
npm run seed
```

The app runs at `http://localhost:3000`.  
The Payload admin panel is at `http://localhost:3000/admin`.

### Files you must add manually

| File | Purpose |
|---|---|
| `.env` | Copy from `.env.example` and fill in `DATABASE_URI` and `PAYLOAD_SECRET` |
| `public/sounds/laugh.mp3` | Played when score < 20%. Any short laugh/fail sound works. App degrades gracefully if missing. |

---

## Project Structure

```
src/
  app/
    (payload)/
      admin/[[...segments]]/page.tsx   — Payload admin UI
      api/[...slug]/route.ts           — Payload REST + auth API handler
    api/
      quiz/start/route.ts              — POST: pick N random questions (no correctIndex)
      quiz/submit/route.ts             — POST: score answers server-side, save Attempt
    auth/page.tsx                      — Login / sign-up
    quiz/page.tsx                      — 4-step quiz flow
    page.tsx                           — Landing (scratch mask)
    layout.tsx
    globals.css
  collections/
    Users.ts
    Questions.ts
    Attempts.ts
  components/
    Mask.tsx                           — Canvas scratch-to-reveal
    PercentInput.tsx                   — Digit-only 0-100 input
    QuestionCard.tsx                   — Animated question + options
    Result.tsx                         — Score display, confetti, laugh
  payload.config.ts
  seed.ts
public/
  sounds/laugh.mp3                     — Add manually
```

---

## Editing Questions

Run `npm run seed` once to populate the database, then go to `/admin` and edit each question's text, options, and `correctIndex` to match your real answers.

---

## License

MIT
