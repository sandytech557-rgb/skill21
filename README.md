# SkillSwap – Peer Skill Exchange & Time-Credit Platform

**Student Roll Number:** `2601030045`

SkillSwap is a full-featured, responsive web application where students can teach skills they know and learn skills they need by exchanging **time credits** instead of money.

---

## Tech Stack

- **Frontend:** React.js (Vite)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **State & Persistence:** Centralized business-logic engine + browser `localStorage`
- **Testing:** Node.js built-in test runner (`node --test`)
- **Deployment:** Vercel-ready static bundle (`npm run build`)

---

## Core Modules

### 1. Dashboard
- Personalized welcome banner with active member name, role, and roll number (`2601030045`).
- Live KPI cards: **Available Credits**, **Total Sessions**, and **Skills Offered**.
- Quick view of **Upcoming Sessions** and **Recent Transactions**.

### 2. Skill Marketplace
- 12+ sample skill offers across categories (`Programming`, `Design & UI`, `Data & AI`, `Languages`, `Music & Audio`, `Academics`, `Career & Prep`).
- Real-time search by **skill title** or **mentor name**.
- Filters for **Category** and **Level** (`Beginner`, `Intermediate`, `Advanced`).
- Sorting by **Highest Rated**, **Credits (Low to High)**, and **Credits (High to Low)**.
- Displays **`FULLY BOOKED`** when no slots remain and prevents booking your own offers.

### 3. Credit Wallet
- Every new member starts with **10 credits**.
- Displays current credit balance and complete immutable transaction ledger (`Booking`, `Refund`, `Earning`).
- Wallet balance is always derived directly from `10 + sum(transactions)` so balance and ledger can never diverge.

### 4. Session Booking & My Sessions
- Enforces all booking validations:
  - Sufficient credits
  - Slot not already booked or in the past
  - Maximum of **3 active bookings** per learner
  - No overlapping session times
  - Cannot book own offer
- **Cancellation & Refund Rules:**
  - `>= 2 hours` before start: **100% refund**
  - `< 2 hours` before start: **50% refund (rounded down)**
  - Releases the slot immediately upon cancellation
- **Ratings:** Learners can rate `Completed` sessions once (1–5 stars), automatically updating the offer's average rating.

### 5. Mentor Desk
- Create new skill offers with title, category, level, duration (`30` or `60` min), credit cost (`1–5`), and at least one future time slot.
- View received bookings sorted by start time.
- Mark sessions `Completed` (only after the scheduled start time and never for cancelled sessions) to credit the mentor's wallet.

---

## Demo Member System

Switch between 5 fictional demo members at any time from the top bar:
- **Aarav Sharma** (CS Junior • React & Python)
- **Maya Patel** (Design Senior • Figma & UI)
- **Liam Chen** (Data Science • ML & SQL)
- **Sofia Rodriguez** (Linguistics • Spanish & French)
- **Noah Kim** (Audio & Music • Production)

Use the **Reset Demo** button in the header to restore initial seed data at any time.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run business-logic unit tests (13 scenarios)
node --test src/engine/skillswapEngine.test.js

# Build for production (Vercel)
npm run build
```

---

## Project Structure

```text
src/
├── components/
│   ├── Dashboard.jsx
│   ├── Marketplace.jsx
│   ├── MentorDesk.jsx
│   ├── MySessions.jsx
│   └── Wallet.jsx
├── engine/
│   ├── seedData.js
│   ├── skillswapEngine.js
│   ├── skillswapEngine.test.js
│   └── storage.js
├── utils/
│   └── formatters.js
├── App.jsx
├── index.css
└── main.jsx
```
