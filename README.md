# Do You Really Know Me

A personal friendship quiz web app built with Next.js, Payload CMS 3, and MongoDB.

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.0.0-61DAFB?logo=react)
![Payload CMS](https://img.shields.io/badge/Payload_CMS-3.94.2-A3123F)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178C6?logo=typescript)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.11.17-ff0055?logo=framer)
![Node](https://img.shields.io/badge/Node-%3E%3D18-339933?logo=node.js)

Live demo: [knowfahad.vercel.app](https://knowfahad.vercel.app)

---

## Overview

Do You Really Know Me is a personal quiz app where friends test how well they know you. Players sign up or log in, enter their display name, rate how well they think they know you, choose a difficulty level, and answer questions without seeing right or wrong feedback along the way. At the end, the server calculates their score, compares it against their self-rating, and ranks their best attempt on the leaderboard.

---

## Features

- **Loader and Landing Page**: Once-per-session animated loader followed by a single-viewport landing page with feature chips, inline SVG illustration, and quick links to play or view the leaderboard.
- **Authentication and Name Step**: Dedicated `/auth` page with login/sign-up toggle, show/hide password, and inline validation, plus an editable `"What should we call you?"` step before each quiz.
- **Self-Rating Step**: Four selectable confidence levels compared against the player's actual score on the result screen.
- **Difficulty Levels**: Easy (10 questions), Medium (15 questions), and Hard (all 20 questions) picked randomly from the 20 stored questions.
- **Secret Answers**: `correctIndex` never leaves the server; scores are calculated server-side in `/api/quiz/submit` with no per-question right or wrong feedback.
- **Tamper-Proof Completion Time**: Server-signed `httpOnly` cookie (`quiz_session`) tracks start time and rejects impossibly fast submissions.
- **Result Screen**: Animated percentage count-up, inline SVG trophy, total/correct/incorrect stats, self-rating comparison, personalized messages, laugh audio below 20%, and crimson/white/gold confetti above 90%.
- **Canvas Share Card**: 1080x1080 PNG result card generated via HTML5 Canvas with native `navigator.share` or download and clipboard fallback.
- **Leaderboard**: Per-level ranked table (`/leaderboard`) showing each player's best attempt sorted by highest score then fastest time (`mm:ss`).
- **User Menu**: Fixed top-right menu for logged-in users with leaderboard link and logout.
- **Payload Admin Panel**: Styled in the same light crimson theme at `/admin` with role-based access (`role: "admin"` required) so questions can be managed without code changes.

---

## Screenshots

Screenshots show seeded demo data from the seed script.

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

## Getting Started

### Prerequisites

- Node.js 18+ (from `package.json` `engines.node`)
- MongoDB Atlas cluster (or local MongoDB instance)

### Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URI`: MongoDB connection string.
   - `PAYLOAD_SECRET`: Secret key for Payload auth and session signing (generate with `openssl rand -hex 32`).
   - `NEXT_PUBLIC_SERVER_URL`: Public URL of the app (no trailing slash), used as a fallback for the share link when `window` is unavailable (in the browser, `window.location.origin` is used).

3. Start the development server:
   ```bash
   npm run dev
   ```

4. (Optional) Seed 20 sample questions:
   ```bash
   npm run seed
   ```
   Warning: `npm run seed` refuses to run if questions already exist or if `NODE_ENV=production`. To overwrite existing questions, pass `--force` (`npm run seed -- --force`). Do not run it after editing your real questions.

5. Create the first admin account at `http://localhost:3000/admin/create-first-user`.

Note: Do not run `npx payload generate:importmap` on an older Node version with the known `undici` `Illegal constructor` crash; update Node instead.

---

## Project Structure

```text
src/
  app/
    (payload)/        Payload admin routes, layout, custom.css, importMap.js
    (site)/           Public site routes (/, /auth, /quiz, /leaderboard)
    api/quiz/         Quiz API routes (start, submit, leaderboard)
  collections/        Payload collections (Users, Questions, Attempts)
  components/         UI and admin components
  lib/                Session signing and canvas share card generator
  payload.config.ts   Payload CMS configuration
  seed.ts             Question seed script
```

---

## Security Notes

- **Secret Answers**: `correctIndex` is excluded from all public APIs and client payloads; scoring runs strictly on the server.
- **Access Control**: Only `role: "admin"` users can access `/admin` or create/update/delete questions; public sign-up always assigns `role: "user"`.
- **Server-Side Timing**: Quiz duration is computed from a server-signed `httpOnly` cookie (`quiz_session`).
- **Environment Secrets**: `.env` is listed in `.gitignore` and never committed.

---

Made by Fahad Musa
