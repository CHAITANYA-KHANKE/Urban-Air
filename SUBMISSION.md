# Aeriq — Suggested submission narrative

## One-line pitch

Aeriq turns regional air-quality context into affordable, explainable daily actions for families—India-first, worldwide by choice.

## Challenge fit

The supplied challenge asks for a GenAI-powered assistant for severe winter smog and urban pollution, personalized daily routines, indoor guidance, sustainable choices, and direct explanations. Aeriq combines a source-labelled regional air overview with optional Gemini chat and structured routine generation, a source-control indoor coach, and qualitative sustainable swaps.

Do not claim hyperlocal sensing, official CPCB values, guaranteed health outcomes, numerical carbon savings, cloud accounts, or live GenAI if those services are not configured and demonstrated.

## Three-minute demo

**0:00–0:20 — Problem**
“An AQI number does not tell a family how to plan the school run, commute or evening cooking. Aeriq helps turn awareness into practical next steps.”

**0:20–0:50 — Understand the data**
Open the guest overview in Pune. Point to the US AQI standard, source, valid time and model-estimate label. “This is CAMS regional model data via Open-Meteo, not a measurement outside this home.” Show the daily interpretation.

**0:50–1:35 — Personalized routine**
Choose a commute, a no-cost budget and broad household preferences. Build a routine. With a working key, point to the AI-generated label. Explain the morning/day/evening actions, why each may help and its caveat. Save locally and tick one step.

**1:35–2:05 — Indoor source control**
Open the indoor coach. Select smoke/incense and kitchen ventilation. Show Do now / Improve / Avoid. Explain why reducing a source is more useful than promising that a plant or fragrance will clean the room.

**2:05–2:35 — Sustainable swap and follow-up**
Bookmark one feasible commute or household swap and explain its pollution pathway without inventing percentages. Ask the assistant a practical follow-up. Show the response's mode/source limitations.

**2:35–3:00 — Trust and reach**
“Pune is the default, but the user can choose a global city. Automatic refresh updates air data without changing the location or requesting GPS. Core use is guest-first. Secrets are server-side, and local saves are not presented as cloud sync.”

## If a provider fails during the recording

Do not hide the error or manufacture data. Show the unavailable or educational fallback label and explain the resilience design. A prerecorded fallback-only run should not be described as proof that live Gemini worked.

## Architecture in one sentence

Next.js hosts the responsive guest interface and server-side provider/model endpoints; Zod validates external data and structured actions; minimal preferences and saved plans stay in the browser.
