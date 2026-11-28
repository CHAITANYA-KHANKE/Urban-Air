# Aeriq — PromptWars readiness audit

**Basis:** the provided Challenge 06 screenshot and project PRD. This is not verification of additional official competition rules or judging criteria.

## Short verdict

The guest MVP covers the supplied challenge's main workflows: understandable air context, personalized routines, indoor source-control guidance, feasible sustainable alternatives, and explanations of why actions may help. **A real Gemini key and a successful live generation test are still required before describing the submission as a working live-GenAI demo.**

Default is Pune, India. Global search remains available. Data refresh never changes the selected city or triggers GPS.

## Required / useful / not needed now

| Item | Priority | Current state / decision |
|---|---|---|
| Air data source, standard, valid time and freshness | Must-have | Implemented; modelled US AQI, not CPCB or a sensor reading |
| Clear local interpretation | Must-have | Added a context-aware “What this means for your day” panel |
| GenAI assistant | Must-have for a live-GenAI demo | Server pipeline implemented; real owner key and provider test pending |
| Personalized AI routine | Must-have | Added real server generation, schema/budget validation, and an honest fallback |
| Practical indoor guidance | Must-have | Conditional rule-based coach; no sensor/medical claims |
| Sustainable alternatives and direct explanation | Must-have | Cost-aware qualitative swaps; pathway/first-step explanation, no invented percentages |
| India default + global availability | Must-have for this project | Pune default; manual worldwide city/country/timezone; no auto-relocation |
| Safe server API keys | Must-have | `.env.local` / host variables; setup/status UI; no browser key storage |
| Loading, unavailable, stale and offline handling | Must-have | Implemented; no fake AQI fallback |
| Guest-first evaluation | Must-have | No forced account creation |
| Mobile and core-flow testing | Must-have | Browser smoke tests pass |
| Local saves and bookmarks | Useful | Implemented and explicitly browser-local |
| Small knowledge hub | Useful | Implemented; keep it small |
| Accounts / Supabase / cloud sync | Optional for this guest demo | Not implemented; defer unless competition rules demand accounts |
| Exact CPCB index / station readings | Optional provider upgrade | Not included; never relabel US AQI as Indian AQI |
| Hinglish / local-language UI | Optional improvement | English UI retained; core reliability first |
| Leaderboards, community feed, IoT, admin CMS | Not needed now | Do not add for the current challenge MVP |
| Exact CO2/PM savings calculator | Not needed without a defensible method | Intentionally omitted |
| Paid map API / constant GPS tracking | Not needed | Do not add; would increase cost and privacy burden |
| Repeated background AI generation | Not needed | AI is user-triggered; only public air data refreshes every ten minutes |
| Fake login, fake readings, fake success states | Never needed | Do not add or imply these work |

## Gaps found and fixed in this revision

1. The routine button previously changed only a UI state over educational templates. It now calls `/api/routine`, validates inputs, retrieves fresh server context when possible, requests structured Gemini output when configured, validates action slots/costs, and labels fallback mode honestly.
2. Worldwide search previously omitted country metadata for many results. It now preserves country, country code and timezone, and the header does not label non-India cities as India.
3. Data refresh is now automatic every ten minutes while online and visible, without changing coordinates, calling GPS, or resetting a manual location.
4. Times use the selected city timezone; the default is Asia/Kolkata even if the viewer's browser timezone is elsewhere.
5. Added owner-facing server configuration instructions/status and a CLI key/provider verification command, without exposing or collecting keys in the browser.
6. Assistant follow-ups can use six recent in-memory messages. Fresh qualitative AQI category can ground responses without giving the model permission to invent numbers.
7. Current-day checkmarks are date-scoped; plan content is kept stable during data refresh and invalidated for different location/preferences/date.
8. Provider normalization now rejects additional malformed/future/unsorted data cases. Request readers enforce size limits even without Content-Length. Routine endpoint has a rate limit.
9. Added a useful dashboard interpretation rather than leaving families with only a number.
10. Added tests for default/global location, stable refresh, key configuration, actual routine endpoint, malformed data, AI success/failure contracts and basic safety checks.

## API key: owner action needed

Edit the project-root `.env.local`:

```dotenv
GEMINI_API_KEY=your_actual_secret_key
GEMINI_MODEL=gemini-2.5-flash
```

Use a model enabled for your account. Run `npm run check:ai`, restart/redeploy, then generate both a chat answer and a routine. Confirm that both say **AI-generated**, not educational fallback. A detected key alone does not prove provider access or available quota. Do not paste secrets into public chat, screenshots, browser forms or source control.

The current free Open-Meteo air/geocoding integration does not require another API key. Check provider terms, attribution and non-commercial eligibility before deployment. A switch to a different air provider would need separate implementation and verification.

## Verification and remaining limitations

- **17 server/schema/integration-unit checks pass.** Provider and Gemini responses in these tests are mocked deliberately.
- **20 browser checks pass** (13 core + 7 additional India/global/configuration checks), including actual air/geocoding requests and a simulated-clock refresh regression.
- TypeScript and the optimized Next.js production build pass.
- No real Gemini credential was supplied. Live Google authentication, model availability, quota, region eligibility, generated output quality and production latency remain unverified.
- Guardrails are conservative, not a guarantee of zero hallucinations or unsafe output. More adversarial testing is required with the actual model/key.
- No authentication/cloud persistence, comprehensive accessibility audit, distributed rate-limit store, measured CPCB station feed, or production security certification is claimed.
- Numerical impact remains qualitative by design; neither a checked action nor a swap bookmark proves a health/emissions benefit.

## Before submission

- [ ] Add the real Gemini key and verify with `npm run check:ai`.
- [ ] Verify chat + routine generation in the actual deployed site, not only locally.
- [ ] Test fresh browser guest entry on mobile and desktop.
- [ ] Make sure source/timestamp/US AQI/modelled labels remain visible in the demo.
- [ ] Use a supported city and show failure states honestly if a provider is down.
- [ ] Check the official submission form, video requirements, deadline and any rules not included in the supplied screenshot.
- [ ] Do not put keys, account credentials or unredacted environment screenshots in the presentation.
- [ ] Use the short demo story in SUBMISSION.md; do not describe fallback as real GenAI.
