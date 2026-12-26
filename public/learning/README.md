# AMERGO learning preview — v0.1.0

Run `npm test` (Node.js 20+) and `npm start`, then open http://localhost:8000. No install dependencies. The standalone HTML may also be opened directly.

## Implemented
- Arabic RTL, mobile-first responsive app, 9 grade choices, 2 terms and 3 age-adaptive visual/content tiers.
- Word, verb and grammar practice; multiple-choice, spelling tiles, free typing, immediate explanation and browser pronunciation.
- Per-grade & term local progress, XP, daily goals, and a due-review schedule.
- AMERO/GOGO rendered 3D mascot artwork, not live 3D animated models in this preview.

## Review
Six automated tests validate the practice engine and simulated UI events including profile creation, correct answer, saved XP, independent grade/term progress, and tutor availability notice. JavaScript syntax checked. Browser rendering and device testing remain outstanding.

## Next steps / boundaries
The learning bank is original demo content, NOT aligned to or taken from official Ministry books. No production login, cloud database, live Groq model/audio, microphone recording, or deployment configuration. Before release, verify curriculum per grade and term against authorized official sources, design a real database with grade/term/unit/version, enforce access controls, and integrate server-only Groq API with appropriate child privacy protections. Do not place API keys in frontend code. No tests or proctoring functionality is included.
