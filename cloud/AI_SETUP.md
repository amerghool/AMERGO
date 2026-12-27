# AMERO AI — supervised adult tester beta
Server-only Groq endpoint: /api/tutor. Text chat, 12-second recorded speech-to-text, explicit playback using documented English or Saudi Arabic TTS. It is turn-based, not live streaming. No chat or audio data is written to AMERGO's database. Groq receives the submitted text/audio and has its own data handling terms.
A verified Supabase user and explicit allowlisted adult test account are required. Before enabling for school pupils, implement verified guardian consent, appropriate privacy review, retention, content safety review and supervised pilot. The checkbox alone is not verified consent.
Vercel environment variables:
- GROQ_API_KEY: use a rotated key; set only as a sensitive server environment variable.
- AMERGO_AI_ENABLED=true
- AMERGO_AI_TEST_EMAILS: comma-separated verified adult tester email(s), not student addresses
- AMERGO_ENABLE_VOICE=true (optional; leave off until adult tests)
Configure on the intended trial deployment environment and redeploy. Do not expose or commit secrets. Check model access, terms, rate limits and provider spending controls; no guarantee of free usage.
Quota migration ai_quota.sql has been applied and tested on the selected project: 15 daily operations per account, 120 across the project, UTC, no message data stored. Every chat, transcription and speech call independently consumes one operation. API checks identity and quota before calling Groq. Tests use a mocked provider, not a live key.
Arabic TTS model is Saudi dialect, not Egyptian. Chat prompt uses short age-appropriate explanations; generated replies can be wrong and curriculum mapping is not complete. Enable only for adult testing until reviewed.

Separate study_chat_quota.sql budgets: chat 30 operations/account/day and 240/project/day; practice generation 10/account/day and 80/project/day. Existing shared voice/coach budgets remain unchanged. Ordinary exercises remain unlimited. Upstream provider limits still apply.
