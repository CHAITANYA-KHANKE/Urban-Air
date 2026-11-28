# Urban Air (Aeriq) — Urban Air Quality & Daily Action Assistant

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?logo=google-gemini)](https://ai.google.dev/)
[![Open-Meteo](https://img.shields.io/badge/Data-Open--Meteo_CAMS-green)](https://open-meteo.com/)

> **India-first. Worldwide by choice. Honest about the air.**  
> An intelligent, guest-first web platform built for Google Developer PromptWars. Urban Air transforms raw atmospheric data into actionable household guidance, personalized daily schedules, indoor source-control coaching, and feasible sustainable swaps.

---

## 🌟 Why Urban Air?

During severe seasonal smog and everyday urban congestion, knowing an Air Quality Index (AQI) number is not enough. A number like `182` does not tell a family:
- When is it safe to commute or drop children off at school?
- How should kitchen ventilation and cooking routines be adjusted?
- What are affordable, practical steps to protect vulnerable household members without buying expensive gadgets?

**Urban Air** bridges the gap between atmospheric telemetry and human behavior. It interprets complex pollution data and provides realistic, cost-conscious, and verified daily routines.

---

## 🏗️ System Architecture & How It Works

Urban Air uses a hybrid architecture combining real-time atmospheric modeling, deterministic rule engines, and Google Gemini GenAI with strict schema validation.

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Next.js 16 App Router                         │
├──────────────────────────┬─────────────────────────────────────────────┤
│   Client (Guest-First)   │  • Pune default (India) with global search   │
│                          │  • Persistent browser state (localStorage)  │
│                          │  • Zero mandatory account barriers          │
├──────────────────────────┼─────────────────────────────────────────────┤
│   Live Data Pipeline     │  • Open-Meteo CAMS atmospheric forecasts    │
│   (/api/air, /api/cities)│  • 10-minute cache revalidation             │
│                          │  • Explicit US AQI standard disclosure      │
├──────────────────────────┼─────────────────────────────────────────────┤
│   GenAI Engine           │  • Google Gemini 2.5 Flash API              │
│   (/api/routine,         │  • Grounded in qualitative air bands        │
│    /api/assistant)       │  • Strict Zod JSON schema validation        │
│                          │  • Medical interceptor & claim guardrails   │
├──────────────────────────┼─────────────────────────────────────────────┤
│   Graceful Fallbacks     │  • Rule-based guidance if AI key is absent  │
│                          │  • No blank screens or unhandled failures   │
└──────────────────────────┴─────────────────────────────────────────────┘
```

### 1. Air Quality Intelligence (`/api/air`)
* Fetches near-real-time atmospheric forecasts from the **Copernicus Atmosphere Monitoring Service (CAMS)** via **Open-Meteo**.
* Normalizes PM2.5, PM10, NO₂, and O₃ concentrations.
* Caches responses for 10 minutes to respect provider rate limits and optimize speed.
* Labels data honestly as a **regional atmospheric model estimate** rather than a hyper-local doorstep sensor.

### 2. Personalized AI Routine Engine (`/api/routine`)
* Takes user location, commute type (Public transport, Walking, Cycling, Car, WFH), household vulnerability, and budget preferences.
* Supplies Gemini with fresh, qualitative air context (e.g. "Unhealthy for Sensitive Groups").
* Enforces strict JSON schemas: requires exactly 4 time-sliced actions (Morning, Commute, Midday, Evening) with costs, effort levels, practical rationale, and limitations.
* **Fail-Safe Fallback:** If no API key is configured or rate limits are reached, the app automatically serves curated rule-based routines so the user experience never breaks.

### 3. Indoor Air Quality Coach
* Focuses on **source control first**: reducing pollutants before they enter indoor air.
* Organizes interventions into **Do Now**, **Improve When Possible**, and **Avoid**.
* Debunks unsafe advice: warns against blocking combustion appliance ventilation and avoids misleading claims regarding indoor plants or air fresheners.

### 4. Interactive Air Assistant (`/api/assistant`)
* Server-side conversational companion powered by Gemini.
* Pre-screened with strict medical safety interceptors (detects emergency terms like chest pain, severe shortness of breath, asthma flare-ups) and provides immediate first-aid/emergency advisories rather than diagnosing.
* Guardrails strip hallucinated statistics or unverified claims.

### 5. Sustainable Everyday Swaps
* Curated catalog of feasible lifestyle choices across Commute, Home, Energy, and Waste.
* Explains the pollution reduction pathway qualitatively without inventing fake numerical carbon or particulate percentages.

---

## 🛡️ Trust, Privacy & Data Honesty

Urban Air adheres to strict data transparency standards:
1. **Model vs. Sensor Disclosure:** Clarifies that data represents ~45 km atmospheric model grids, not micro-sensors outside a specific residence.
2. **Index Standard Transparency:** Clearly labels all values under the **US AQI** standard so users do not confuse them with India's CPCB standard.
3. **No Phantom Precision:** Refuses to generate plausible-looking fake readings if data is unavailable or stale.
4. **Privacy First:** No GPS tracking required; uses approximate coordinates rounded to two decimal places only upon explicit user request. No user data leaves the browser.
5. **Safe Key Handling:** Secrets are kept strictly server-side in `.env.local` and are never bundled into client-side code.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: v20.9.0 or higher (v20.12+ recommended)
* **npm**: v10.0.0 or higher

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/CHAITANYA-KHANKE/Urban-Air.git
   cd Urban-Air
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` to add your optional Google Gemini API key:
   ```dotenv
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
   > *Note:* The application will run smoothly even without an API key using built-in rule-based fallback responses.

4. **Verify AI Key (Optional):**
   ```bash
   npm run check:ai
   ```

5. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🧪 Testing & Verification

The project includes an end-to-end automated test suite:

```bash
# Run TypeScript compilation check
npm run typecheck

# Run unit and API route tests
npm test

# Build for production
npm run build
```

---

## 📁 Repository Structure

```
Urban-Air/
├── app/                      # Next.js 16 App Router
│   ├── api/                  # Server-side API Route Handlers
│   │   ├── air/              # CAMS air quality fetcher & normalizer
│   │   ├── assistant/        # Gemini conversational agent & guardrails
│   │   ├── cities/           # Open-Meteo geocoding search
│   │   ├── routine/          # Structured AI daily routine generator
│   │   └── status/           # Server configuration & health probe
│   ├── [[...slug]]/          # Main dashboard views & user journeys
│   ├── layout.tsx            # Root layout, fonts, and metadata
│   └── page.tsx              # Application entry point
├── lib/                      # Core business logic & schemas
│   ├── air.ts                # Air quality data transformation & caches
│   ├── guide.ts              # Curated fallback knowledge base
│   ├── routine.ts            # Routine rules & action generators
│   └── server-ai.ts          # Gemini API wrapper, Zod schemas, rate limiters
├── public/                   # Static assets & icons
├── qa/                       # Test suites & smoke tests
├── scripts/                  # CLI utilities (check-ai.mjs)
├── .env.example              # Environment variables template
├── next.config.ts            # Next.js configuration
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Project documentation
```

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/).
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` under **Project Settings → Environment Variables**.
4. Click **Deploy**. Next.js will build and deploy automatically.

### Deploy to Docker / Cloud Run
Build and run with a standard Node.js production image:
```bash
npm run build
npm run start
```

---

## 📄 License & Disclaimer

* **Disclaimer:** Urban Air provides environmental educational guidance. It is not an atmospheric sensor and does not provide medical diagnosis, treatment, or clinical advice. Consult qualified healthcare professionals and official municipal advisories during pollution emergencies.
* **Air Data Attribution:** Atmospheric model data provided by [Open-Meteo](https://open-meteo.com/) via the Copernicus Atmosphere Monitoring Service (CAMS).
