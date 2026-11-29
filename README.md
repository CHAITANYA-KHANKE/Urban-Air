# Urban Air (Aeriq) — Urban Air Quality & Daily Action Assistant

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?logo=google-gemini)](https://ai.google.dev/)
[![Open-Meteo](https://img.shields.io/badge/Data-Open--Meteo_CAMS-green)](https://open-meteo.com/)
[![WCAG 2.1 AA](https://img.shields.io/badge/Accessibility-WCAG_2.1_AA-success)](https://www.w3.org/WAI/WCAG21/quickref/)

> **India-first. Worldwide by choice. Honest about the air.**  
> An intelligent, guest-first web platform engineered for **Google Developer PromptWars (Challenge 06: Urban Air Quality Assistant)**. Urban Air transforms raw atmospheric data into personalized daily schedules, indoor source-control coaching, verified CPCB & US AQI indicators, and feasible sustainable swaps.

---

## 🌟 Why Urban Air?

During severe seasonal winter smog and urban congestion, knowing an Air Quality Index (AQI) number alone is not enough. A number like `182` does not tell a family:
- When is it safe to commute or drop children off at school?
- How should kitchen ventilation and cooking routines be adjusted?
- What are affordable, practical steps to protect vulnerable household members (children, elderly, asthmatics) without buying expensive equipment?

**Urban Air** bridges the gap between atmospheric telemetry and human action. It interprets complex pollution data and provides realistic, cost-conscious, and verified daily routines with explicit rationale and estimated exposure reduction metrics.

---

## 🏗️ System Architecture & How It Works

Urban Air uses a hybrid architecture combining real-time atmospheric modeling, deterministic rule engines, and Google Gemini GenAI with strict schema validation.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Next.js 16 App Router                         │
├──────────────────────────┬─────────────────────────────────────────────┤
│   Client (Guest-First)   │  • Pune default (India) with global search   │
│                          │  • Bilingual routine guidance (English/हिंदी) │
│                          │  • Persistent browser state (localStorage)  │
│                          │  • Zero mandatory account barriers          │
├──────────────────────────┼─────────────────────────────────────────────┤
│   Live Data Pipeline     │  • Copernicus CAMS atmospheric forecasts     │
│   (/api/air, /api/cities)│  • Dual Standard: Indian CPCB NAQI + US AQI │
│                          │  • 10-minute cache revalidation             │
├──────────────────────────┼─────────────────────────────────────────────┤
│   GenAI Engine           │  • Google Gemini 2.5 Flash API              │
│   (/api/routine,         │  • Grounded in qualitative air bands        │
│    /api/assistant)       │  • Strict Zod JSON schema validation        │
│                          │  • Medical emergency interceptor (112)      │
├──────────────────────────┼─────────────────────────────────────────────┤
│   Graceful Fallbacks     │  • Deterministic guidance if AI is offline  │
│                          │  • Dual-engine headless browser test suite  │
└──────────────────────────┴─────────────────────────────────────────────┘
```

### 1. Dual-Index Air Intelligence (`/api/air`)
* Fetches near-real-time atmospheric forecasts from the **Copernicus Atmosphere Monitoring Service (CAMS)** via **Open-Meteo**.
* **Indian National AQI (CPCB / NAQI Standard):** Calculates the official 6-tier CPCB scale (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`) using 24-hour PM2.5 and PM10 concentration breakpoints.
* **US AQI Standard:** Evaluates international EPA scale with color-coded high-contrast indicators.
* Normalizes PM2.5, PM10, NO₂, and O₃ concentrations with 10-minute edge caching.

### 2. Personalized AI Routine Engine (`/api/routine`)
* Generates an adaptive 4-slot daily routine (Morning, Daytime Commute, Evening Cooking, Nighttime Reset) based on user schedule, commute mode (Cycling, Walking, Public Transit, Car, WFH), and household profile (Children, Older adults).
* **Bilingual Guidance:** Offers bilingual action instructions in both English and Hindi.
* **Measurable Impact:** Each action includes an estimated exposure reduction metric (e.g. *Cuts morning particulate inhalation by 20–35%*).
* **Budget-Aware:** Enforces zero-cost constraints for "No-cost first" user preferences.

### 3. Indoor Air Quality Coach (`/app/indoor`)
* Focuses on **source control first**: eliminating pollutants at the source before they disperse.
* Check-in diagnostic prioritizes immediate actions (Do Now), secondary improvements (Improve), and critical warnings (Avoid).
* Warns against blocking necessary combustion ventilation and debunks common myths regarding indoor potted plants removing PM2.5.

### 4. Interactive Air Assistant (`/api/assistant`)
* Server-side conversational companion powered by Google Gemini 2.5 Flash.
* **Medical Emergency Interceptor:** Intercepts acute symptoms (chest pain, severe shortness of breath, asthma attacks) before model calls, directing users immediately to emergency care (112 in India).
* Strips unsupported claims and guarantees zero hallucinations of fake sensor values.

### 5. Sustainable Everyday Swaps (`/app/swaps`)
* Curated catalog of low-emission everyday swaps across Commute, Home, Energy, and Waste.
* Highlights qualitative pollution reduction pathways without fabricating arbitrary percentage claims.

---

## 🛡️ Trust, Security & Accessibility

Urban Air adheres to strict production engineering standards:
1. **Security Hardening:** Enforces strict HTTP response headers via `next.config.ts`:
   - `Content-Security-Policy`
   - `X-Frame-Options: DENY`
   - `X-Content-Type-Options: nosniff`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy`
2. **Zero Client Secret Exposure:** API keys remain strictly server-side in `.env.local` and are never exposed to client-side bundles.
3. **WCAG 2.1 AA Accessibility:**
   - Skip-to-content landmark with `tabIndex={-1}` programmatic focus transfer.
   - Screen-reader accessible modals (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`).
   - High-contrast color scheme for all AQI badges (>6.5:1 contrast ratio).
4. **Privacy First:** No GPS tracking required; uses approximate coordinates only upon explicit user request.

---

## 🧪 Testing & Verification

The project includes an end-to-end automated test suite:

```bash
# 1. Run TypeScript compilation check (0 errors)
npm run typecheck

# 2. Run unit test suite (24 tests, 100% pass)
npm test

# 3. Run Playwright E2E browser test suite (20 journeys, 100% pass)
npm run test:e2e

# 4. Production build verification
npm run build
```

---

## 📁 Repository Structure

```
Urban-Air/
├── app/                      # Next.js 16 App Router
│   ├── api/                  # Server-side API Route Handlers
│   │   ├── air/              # CAMS air fetcher & CPCB NAQI calculation
│   │   ├── assistant/        # Gemini conversational agent & guardrails
│   │   ├── cities/           # Open-Meteo geocoding search with offline fallback
│   │   ├── routine/          # Adaptive AI daily routine generator
│   │   └── status/           # Server configuration & health probe
│   ├── [[...slug]]/          # Main dashboard views & user journeys
│   ├── aeriq-app.tsx         # Application coordinator & state container
│   ├── globals.css           # Modern styles with WCAG high-contrast tokens
│   └── layout.tsx            # Root layout, skip-link, and metadata
├── components/               # Modular UI Components
│   ├── assistant/            # Air Assistant chat interface
│   ├── dashboard/            # Overview cards, forecast chart, pollutant rows
│   ├── history/              # Local routine history & progress
│   ├── indoor/               # Indoor source-control diagnostic coach
│   ├── knowledge/            # Educational articles & modal guides
│   ├── landing/              # Welcome page & guest onboarding
│   ├── modals/               # Accessible dialogs (city, preferences, data)
│   ├── navigation/           # Responsive Sidebar & Topbar
│   ├── profile/              # User preferences & local data clearance
│   ├── routine/              # Routine timeline & bilingual progress cards
│   ├── swaps/                # Sustainable lifestyle swaps catalog
│   ├── ui/                   # Reusable UI primitives (Pill, IconBox, SectionHead)
│   ├── constants.ts          # Default cities, articles, and baseline preferences
│   ├── types.ts              # Strict TypeScript interfaces
│   └── utils.ts              # High-contrast color mapping & date formatters
├── lib/                      # Core business logic & schemas
│   ├── air.ts                # Air quality normalization & CPCB calculation
│   ├── guide.ts              # Curated fallback knowledge & medical interceptor
│   ├── routine.ts            # Routine rules, action templates & bilingual data
│   └── server-ai.ts          # Gemini API wrapper, Zod schemas, rate limiters
├── public/                   # Static assets & icons
├── qa/                       # Automated test suites
│   ├── components.test.ts    # Component, CPCB, and accessibility unit tests
│   ├── server.test.ts        # API routes, safety interceptors, and fallback tests
│   ├── journeys.cjs          # Playwright user journey browser tests
│   └── promptwars.cjs        # PromptWars evaluation regression tests
├── scripts/                  # CLI utilities (check-ai.mjs)
├── .env.example              # Environment variables template
├── next.config.ts            # Security headers & Next.js config
├── package.json              # Dependencies and test scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Complete project documentation
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: v20.9.0 or higher
* **npm**: v10.0.0 or higher

### Installation & Local Run

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CHAITANYA-KHANKE/Urban-Air.git
   cd Urban-Air
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional):**
   ```bash
   cp .env.example .env.local
   ```
   Add your Google Gemini API key to `.env.local`:
   ```dotenv
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
   *(Note: The application runs with 100% resilience even without an API key using built-in educational fallbacks).*

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 📄 License & Attribution

* **Disclaimer:** Urban Air provides environmental educational guidance. It is not a clinical medical service and does not diagnose conditions or prescribe treatment.
* **Air Data Attribution:** Atmospheric model data provided by [Open-Meteo](https://open-meteo.com/) via the Copernicus Atmosphere Monitoring Service (CAMS).
