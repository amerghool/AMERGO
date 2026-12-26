# AMERGO cloud accounts (staged)

This folder is a separate cloud-account build. The current root learning preview is unchanged.

## Run
- Node.js 22+; `npm ci`, `npm test`, `npm run build`.
- Serve this directory over HTTP, not file://. `python3 -m http.server 8000` is sufficient.
- The bundled app requires an active, authorized Supabase project. Until configured it displays a blocking setup notice, not a mock login.
- Set only the project URL and public publishable key in config.js. Never store a Groq or Supabase secret key in frontend code.
- Apply schema.sql as a reviewed migration to the correct project after inspecting any existing tables. Set approved auth redirect URLs, email confirmation, password policy, appropriate signup rate limits and mail delivery. Do not enable anonymous login.
- Verify two test users cannot read/write one another's row, anonymous requests cannot read it, session refresh works, password reset works, and progress syncs across devices. These require an active project.
- The state column is untrusted self-reported practice progress; never use it for official marks, billing, or authorization. Server-graded curriculum/assessment tables are a separate future stage.
- The UI asks users who are minors to use a parent's email with permission, but this is not verified consent. Before student launch, finalize appropriate parental-consent process, privacy notices, data retention, deletion and school controls. Do not collect microphone recordings here.

## Verification
10 Node tests pass (previous practice tests + sync ordering, conflict rejection and retry). SDK bundle builds successfully. No live database migration, authentication or cross-user RLS test has been run because the two connected projects were inactive and project selection is pending.

The Groq API key previously shared in chat should be rotated; integrate the replacement as a server-only environment variable later.

### Ministry curriculum coverage (2026–2027)
- Nine term-one source PDFs reviewed from the Ministry student-books library (primary and preparatory), 54 unit headings in `units.js`.
- Original supplementary pilot: unit 1 for each grade, six word exercises, six verb exercises and three grammar exercises. Other units are explicitly index-only. No book content or PDF redistribution.
- Term-two sources were not listed at review: generic practice is labeled as such, with no speculative official mapping.
- New pilot IDs are grade/term/unit-specific. Prior practice history and XP are preserved, but are excluded from current unit mastery and review.
- Publishing for children remains pending content review, consent/privacy, and live account/AI verification.

## Current preview: full first-term practice bank
- 54 reviewed first-term unit headings; 810 base exercises plus supplementary vocabulary and difficulty variants, 3,084 question IDs total.
- Scope selectors: skill lesson, unit, whole term. Daily easy/medium/hard progression is by selected scope. Local XP has no daily limit. The weekly pseudonymous opt-in competition verifies static answers in Postgres and only awards once per question per Cairo day. Not an official assessment or cheat-proof leaderboard.
- AI generates extra vocabulary cloze questions from curated terms after the hard round is exhausted; it receives no student text or identifiers and has quota/fallback. Generated content is not ranked; grammar uses static fallback. Provider calls remain unverified live.
- All vocabulary from every Ministry book and every textbook lesson remains to be manually indexed and reviewed; term-two content is not official.
- Apply rank.sql and run seed-rank.mjs output as SQL on the intended project. Manager address is reserved, with NULL user_id until the owner confirms actual account and a privileged operator binds the verified UUID. Admin view only exposes aggregate stats.
- Protected preview only until email round-trip, guardian consent, safety/privacy and curriculum review are completed.

Owner activation: after owner signs up and confirms the intended email, a privileged operator verifies ownership and binds the reserved private admin_membership row to the matching auth.users.id. Do not enable admin by user-editable metadata or frontend email comparison.

## PWA / mastery update
- Standalone manifest, generated 180/192/512 icons, service worker with offline notice; network required to open the account and sync. Never caches API or authenticated page responses. iOS/Android installation instructions provided.
- Learn cards first, then staged mastery. Missed items replay at batch end until individually correct; scope challenge unlocks only once all its existing items have correct mastery state. User can exit without penalty. Progress page uses review card state, not just recent session count.
- Licensed dictionary API pronunciation prefers UK when available, shows Commons source/license, with labeled browser synthesis fallback. Phrase coverage and speech voice availability vary by device. Egyptian encouragement uses reviewed phrases, optional device ar-EG voice, no misleading dialect fallback. Groq can select from vetted encouragement at milestones; no student identifiers or answers are sent.
- Free-form voice conversation stays adult-test-only. Student launch remains pending real-device login/voice/installation, complete textbook coverage, and guardian/privacy review.
