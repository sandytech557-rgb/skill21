# SkillSwap – Peer Skill Exchange & Time-Credit Platform

**Student Roll Number:** `2601030045`  
**Repository:** [sandytech557-rgb/skill21](https://github.com/sandytech557-rgb/skill21)

SkillSwap is a full-featured, responsive peer-to-peer skill exchange platform where students teach skills they know and learn skills they need using **time credits** instead of money. Every member starts with **10 credits**, and every credit movement is recorded in an immutable transaction ledger.

---

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [Architecture & Data Model](#architecture--data-model)
3. [Core Modules](#core-modules)
4. [Business Logic & Validation Rules](#business-logic--validation-rules)
5. [Demo Member System](#demo-member-system)
6. [Getting Started](#getting-started)
7. [Automated Test Suite](#automated-test-suite)
8. [Deploying to Vercel](#deploying-to-vercel)
9. [Project Structure](#project-structure)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React.js (Vite) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| State & Business Logic | Pure centralized engine (`src/engine/skillswapEngine.js`) |
| Persistence | Browser `localStorage` (`skillswap_platform_state_v1`) |
| Testing | Node.js built-in test runner (`node --test`) |
| Hosting | Vercel (static SPA) |

---

## Architecture & Data Model

All state transitions—booking, cancellation, refund calculation, session completion, rating, and offer creation—are handled by pure functions in `src/engine/skillswapEngine.js`. This guarantees:
- **Zero ledger drift:** `getMemberBalance(state, memberId)` always computes `10 + sum(transactions)` rather than storing a separate mutable balance counter.
- **Duplicate protection:** Transactions (`Booking`, `Refund`, `Earning`) and session ratings are guarded against duplicate entries.
- **Offline-first persistence:** Every state update is immediately persisted to `localStorage` via `src/engine/storage.js` and survives page refreshes.

### Core Entities
- **Member:** `{ id, name, role, avatar }`
- **Offer:** `{ id, title, mentorId, mentorName, category, level, duration, creditCost, baseRating, baseRatingCount, slots[] }`
- **Slot:** `{ id, startTime (ISO), isBooked, bookingId }`
- **Booking:** `{ id, offerId, slotId, learnerId, mentorId, mentorName, skillTitle, category, duration, credits, startTime, status, createdAt, rating }`
- **Transaction:** `{ id, memberId, type ('Booking' | 'Refund' | 'Earning'), amount, date, bookingId, sessionTitle, description }`

---

## Core Modules

### 1. Dashboard
- Welcome banner displaying the active member's name, role, and roll number (`2601030045`).
- Real-time KPI cards: **Available Credits**, **Total Sessions**, and **Skills Offered**.
- **Upcoming Sessions** list and **Recent Transactions** feed with quick navigation links.

### 2. Skill Marketplace
- 12+ pre-seeded skill offers across 7 categories (`Programming`, `Design & UI`, `Data & AI`, `Languages`, `Music & Audio`, `Academics`, `Career & Prep`).
- Real-time search by **skill title** or **mentor name**.
- Dropdown filters for **Category** and **Level** (`Beginner`, `Intermediate`, `Advanced`).
- Sorting by **Highest Rated**, **Credits (Low to High)**, and **Credits (High to Low)**.
- Displays **`FULLY BOOKED`** when 0 future slots are available and disables booking on your own offers.

### 3. Credit Wallet
- Every new member starts with **10 credits**.
- Displays current balance, starting grant, and total ledger entries.
- Complete transaction history table showing **Date**, **Type** (`Booking`, `Refund`, `Earning`), **Related Session & Booking ID**, and **Amount**.

### 4. My Sessions
- Lists all learner bookings with Booking ID, skill title, mentor, date, time, duration, credits, and status (`Booked`, `Completed`, `Cancelled`).
- **Cancel Session** button for `Booked` sessions with automatic refund calculation and slot release.
- **1–5 Star Rating** widget for `Completed` sessions (one rating per session).

### 5. Mentor Desk
- Form to publish new skill offers with validation for title, category, level, duration (`30` or `60` min), credit cost (`1–5`), and at least one future time slot.
- **Bookings Received** list sorted chronologically by start time.
- **Mark Completed** action that credits the mentor's wallet only after the session's start time.

---

## Business Logic & Validation Rules

| Action | Validation / Rule |
|---|---|
| **Book Session** | Rejects if insufficient credits, slot already booked, slot in the past, learner has ≥ 3 active `Booked` sessions, session overlaps an existing booking, or learner owns the offer. |
| **Cancel Session** | Allowed only for `Booked` sessions. Refunds **100%** if cancelled `>= 2 hours` before start; **50% rounded down** (`Math.floor(credits * 0.5)`) if `< 2 hours` before start. Releases the slot. |
| **Complete Session** | Allowed only by the offer's mentor, only for `Booked` sessions (not `Cancelled`), and only **after** the scheduled start time. Adds `Earning` transaction to mentor. |
| **Rate Session** | Allowed only for `Completed` sessions, once per booking, with integer stars `1–5`. Automatically updates the offer's average rating. |
| **Create Offer** | Requires title (≥ 3 chars), valid category/level/duration (`30` or `60`), integer credit cost (`1–5`), and ≥ 1 future time slot. |

---

## Demo Member System

Switch between 5 demo members anytime using the header dropdown (no login required):
1. **Aarav Sharma** — CS Junior • React & Python
2. **Maya Patel** — Design Senior • Figma & UI
3. **Liam Chen** — Data Science • ML & SQL
4. **Sofia Rodriguez** — Linguistics • Spanish & French
5. **Noah Kim** — Audio & Music • Production

Click **Reset Demo** in the top bar to restore the initial seed data at any time.

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

---

## Automated Test Suite

Run all 13 business-logic scenario tests using Node's built-in test runner:

```bash
node --test src/engine/skillswapEngine.test.js
```

Covered scenarios:
1. Book a 3-credit session with 10 credits → balance becomes 7.
2. Book a 5-credit session with 4 credits → rejected.
3. Book your own offer → rejected.
4. Book an occupied slot → rejected.
5. Attempt a 4th active booking → rejected.
6. Book overlapping sessions → rejected.
7. Cancel 5 hours before start → 100% refund.
8. Cancel 1 hour before start → 50% refund rounded down.
9. Cancel a completed session → rejected.
10. Complete a session before start time → rejected.
11. Complete a session after start time → mentor earns credits.
12. Rate a session twice → rejected.
13. Create an offer without a time slot → rejected.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Keep the default Vite settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. No environment variables or external database are required.

---

## Project Structure

```text
src/
├── components/
│   ├── Dashboard.jsx          # KPIs, upcoming sessions, recent transactions
│   ├── Marketplace.jsx        # Search, filters, sorting, slot booking modal
│   ├── MentorDesk.jsx         # Create offers & mark received bookings completed
│   ├── MySessions.jsx         # Learner bookings, cancellations, star ratings
│   └── Wallet.jsx             # Credit balance & full transaction ledger
├── engine/
│   ├── seedData.js            # 5 demo members & 12 sample skill offers
│   ├── skillswapEngine.js     # Centralized pure business logic
│   ├── skillswapEngine.test.js# 13 automated scenario tests
│   └── storage.js             # localStorage load, save, and reset
├── utils/
│   └── formatters.js          # Date/time formatting helpers
├── App.jsx                    # Sidebar, top bar, member switcher, routing
├── index.css                  # Tailwind CSS v4 entry
└── main.jsx                   # React root mount
```
