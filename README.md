# Do You Really Know Me

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![Payload CMS](https://img.shields.io/badge/Payload_CMS-3-blueviolet)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-latest-47A248?logo=mongodb)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0055?logo=framer)

**Live demo:** _https://your-deployment-url-here.com_

---

## Overview

A personal quiz web app where your friends test how well they know you. Users experience a loader mask reveal, log in or sign up, self-rate how well they think they know you, choose a difficulty level, answer 10 to 20 questions, and view their result with a count-up percentage, audio effects, confetti, a canvas-generated share card, and a competitive leaderboard.

---

## Features

- **Maskman loader landing page** — full-screen mask reveal loader transitioning seamlessly into a split view with a character panel and animated auth card
- **Auth with display name** — login and sign-up with animated tab underline, inline validation, and required display name (2 to 24 chars)
- **Welcome screen** — engaging intro screen linking directly into gameplay or the leaderboard
- **Self-rating step** — four selectable ratings ("Just a little", "Pretty well", "Almost everything", "I know you inside out!") mapped server-side to compare against the final score
- **Difficulty selection** — three distinct visual cards with hard offset shadows: Easy (10 Qs), Medium (15 Qs), Hard (20 Qs)
- **Animated question flow** — smooth transitions, staggered options, custom checkmark animations, and rotating funny loader messages between questions
- **Secret answer security** — `correctIndex` is strictly server-side and never exposed to the client or public APIs
- **Tamper-proof completion duration** — server-signed session cookie tracking `startedAt` to prevent client spoofing or impossibly fast submissions
- **Rich result screen** — count-up score animation, total questions, correct/incorrect summary, funny self-rating comparison, laugh audio for scores below 20%, and black-and-white confetti bursts for scores above 90%
- **Native canvas share card** — custom canvas-drawn 1080x1080 result card with `navigator.share` support and automatic PNG download fallback with clipboard link copying
- **Public leaderboard** — top 50 ranked list with 3-tier visual podium (1st center and tallest) filtering by difficulty level and sorted by score descending, then duration ascending
- **Role-based admin panel** — Payload admin at `/admin` restricted to users with `role: "admin"`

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
| Framework | Next.js 16 (App Router) |
| CMS / API | Payload CMS 3 |
| Database | MongoDB (via `@payloadcms/db-mongodb`) |
| Language | TypeScript 5 |
| Animations | Framer Motion 11 |
| Effects | canvas-confetti & HTML5 Canvas API |
| Styling | Strict black and white system CSS |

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

The app runs at `http://localhost:3000`.  
The Payload admin panel is at `http://localhost:3000/admin`.

---

## License

MIT
