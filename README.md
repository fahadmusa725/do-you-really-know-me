# Do You Really Know Me

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![Payload CMS](https://img.shields.io/badge/Payload_CMS-3-blueviolet)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-latest-47A248?logo=mongodb)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0055?logo=framer)

**Live demo:** _https://your-deployment-url-here.com_

---

## Overview

A personal quiz web app where your friends test how well they know you. Users see a once-per-session animated loader, land on the welcome screen, sign in or sign up on `/auth`, self-rate their confidence, choose a difficulty level, answer 10 to 20 questions, and view their result with an animated score count-up, confetti, a canvas share card, and a live leaderboard.

---

## Features

- **Light crimson theme** — warm `#FFF7F9` background, `#FFFFFF` rounded cards (20–28 px), `#A3123F` crimson and `#7A0C2E` maroon primary colors, blush `#FDEBF0` accents, curved crimson wave shapes in bottom corners and faint wave top right; Sora font via `next/font/google`
- **Session loader** — 1.6s full-screen loader shown once per session with pulsing question mark card, word fade-in, and crimson progress bar
- **Landing page** — single-viewport hero with staggered entrance, three feature chips, inline SVG illustration, "Let's Play" and "View Leaderboard" buttons
- **Dedicated `/auth` page** — login / sign-up pill toggle with floating labels, show/hide password, inline validation, and required display name on sign up
- **Name prompt** — users without a stored name are prompted with "What should we call you?" before the welcome screen; saved to their user record
- **Self-rating step** — four pill cards with solid crimson selected state, mapped server-side to compare against the final score
- **Difficulty selection** — three hover-lift cards with crimson accent icons: Easy (10 Qs), Medium (15 Qs), Hard (all 20)
- **Animated question flow** — white pill options with lettered circles (A, B, C, D); selected option turns solid crimson with white text and a tick mark; crimson progress bar on blush track
- **Between-question messages** — 12 rotating messages shown for 1800 ms each, never consecutive repeats, no hints of correctness; no delay on the final question
- **Secret answer security** — `correctIndex` is strictly server-side only, never sent to the browser or public APIs
- **Tamper-proof duration** — HMAC-SHA256 signed session cookie tracks `startedAt`; impossibly fast submissions are rejected
- **Result screen** — large crimson count-up score with eased animation, inline SVG trophy, total / correct / incorrect stats, self-rating comparison, crimson, white, and gold confetti for scores above 90%, laugh audio for scores below 20%
- **Canvas share card** — 1080×1080 light crimson card with decorative wave accents, player name badge, score percentage; `navigator.share` with PNG download + clipboard fallback
- **Leaderboard** — trophy SVG title, pill level tabs, single white rounded card with full ranked table (ranks 1–50) with gold, silver, bronze medals for top 3, zebra rows, and current user row highlight; names from `Attempt.playerName` only
- **Role-based admin** — Payload admin at `/admin` restricted to `role: "admin"`; `/admin` styling is completely unaffected by site theme changes

---

## Screenshots

> Screenshots show seeded demo data from the seed script.

<table>
  <tr>
    <td align="center"><b>Landing</b></td>
    <td align="center"><b>Quiz</b></td>
    <td align="center"><b>Result</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="Landing page" width="260"/></td>
    <td><img src="docs/screenshots/quiz.png" alt="Quiz question" width="260"/></td>
    <td><img src="docs/screenshots/result.png" alt="Result screen" width="260"/></td>
  </tr>
  <tr>
    <td align="center"><b>Leaderboard</b></td>
    <td align="center"><b>Admin</b></td>
    <td align="center"><b>Phone view</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/leaderboard.png" alt="Leaderboard" width="260"/></td>
    <td><img src="docs/screenshots/admin.png" alt="Payload admin" width="260"/></td>
    <td><img src="docs/screenshots/phone.png" alt="Phone view" width="260"/></td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| CMS / API | Payload CMS 3 |
| Database | MongoDB (via `@payloadcms/db-mongodb`) |
| Language | TypeScript 5 |
| Animations | Framer Motion 11 |
| Font | Sora via `next/font/google` |
| Effects | canvas-confetti & HTML5 Canvas API |
| Styling | Light crimson CSS variables, scoped to `(site)` route group |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Running MongoDB instance

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in values
cp .env.example .env
# Set DATABASE_URI, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL

# 3. Run development server
npm run dev

# 4. (Optional) Seed 20 questions
npm run seed
```

Note: The share card and share link use `NEXT_PUBLIC_SERVER_URL` from `.env` (falling back to `window.location.origin` in the browser).

The app runs at `http://localhost:3000`.  
The Payload admin panel is at `http://localhost:3000/admin`.

---

## License

MIT
