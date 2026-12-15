# TaleemLink - AIRICE '26 Vibe Coding Challenge (SkillSwap problem statement)

Time limit: **2 hours**, individual. Build a non-monetary marketplace where university students exchange skills.
Judged on: functionality, relevance, innovation, UI/UX, AI utilization, technical understanding.
Rules: built during the competition, no money/payments, **no secrets in the repo**, GitHub repo + README setup + demo video.

## Stack
- `BE/` — Express 5 (ESM), port 8080, cors. Persistence: JSON file (`BE/data/db.json`) — no DB setup, seeded on first run.
- `FE/` — React 19 + Vite. Add: `react-router-dom`, plain CSS (or Tailwind if quick). FE calls the BE directly via `VITE_API_URL` (default http://localhost:8080/api; CORS allows CLIENT_URL).
- Extra BE deps: `jsonwebtoken`, `bcryptjs`, `dotenv`, `nanoid` (or crypto.randomUUID).

## Requirements -> Features (all mandatory)
| Requirement | Implementation |
|---|---|
| Student Profile | Register/login; edit name, university, department, bio, avatar color; **offered skills** and **desired skills** (tag editor) |
| Skill Marketplace | Grid of skill cards (skill + students offering it), category chips |
| Search & Filter | Search by skill/student name; filter by category, "offers" vs "wants" |
| Skill Matching | Mutual match: A offers what B wants AND B offers what A wants (score = overlap count). "Recommended for you" list with match % and reason ("You teach Graphic Design, they teach Python") |
| Exchange Requests | Send (pick skill I give + skill I get + message), accept, reject, cancel |
| Exchange Dashboard | Tabs: Pending (incoming/outgoing), Accepted/Active, Completed; mark as completed |
| UI | Responsive, clean, consistent design, empty/loading/error states |

## Differentiators (AI + innovation) — do after the core works
1. **AI skill assistant** (Claude API, key in `BE/.env`, never committed): suggest skills to learn from bio/goals, and write an exchange request message. Must **fall back** to rule-based output if no key, so demo never breaks.
2. Partial matches (one-way) ranked below mutual matches.
3. Ratings/review after completed exchange (simple 1–5).

## Data model (JSON)
- `users`: id, name, email, passwordHash, university, department, bio, offered[], desired[]
- `skills` catalog: name, category (Programming, Graphic Design, Video Editing, Digital Marketing, Languages, Music, Writing, Other)
- `exchanges`: id, fromUserId, toUserId, offerSkill, wantSkill, message, status (`pending|accepted|rejected|cancelled|completed`), createdAt, updatedAt, rating

## API (`/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /users` (?q, ?skill, ?category), `GET /users/:id`, `PUT /users/me`
- `GET /skills` (catalog with counts of offerers), `GET /skills/categories`
- `GET /matches` (current user, ranked)
- `POST /exchanges`, `GET /exchanges` (mine), `PATCH /exchanges/:id` (`accept|reject|cancel|complete`)
- `POST /ai/suggest`, `POST /ai/message` (with fallback)

## FE pages
`/login`, `/register`, `/` (marketplace + search/filter), `/matches`, `/profile` (edit), `/students/:id`, `/dashboard` (exchanges)

## Backend structure
`BE/app.js` -> `src/routes/*`, `src/controllers/*`, `src/middleware/auth.js`, `src/db.js` (read/write JSON), `src/seed.js` (10–15 demo students incl. the A/B scenario from the paper), `src/services/matching.js`, `src/services/ai.js`.

## Timeline (120 min)
1. 0–15: deps, structure, db + seed, auth
2. 15–40: users/skills/exchanges/matching API (test with curl)
3. 40–85: FE — layout, auth, marketplace + filters, profile editor, matches, request modal, dashboard
4. 85–100: AI features + fallback, polish UI/responsive, empty states
5. 100–115: README (setup steps, `.env.example`), `.gitignore` (node_modules, .env, data/db.json optional), push to GitHub
6. 115–120: record demo video (register -> profile -> match -> request -> accept -> complete)

## Conventions
- Keep it simple, ship working features before polish. No payments/credits/money anywhere.
- Never commit `.env` or API keys; provide `.env.example`.
- Seed data must make the demo work immediately (demo login credentials listed in README).

## Decisions (updated)
- MERN: MongoDB local (`mongodb://127.0.0.1:27017/skillswap`) via Mongoose — replaces the JSON-file idea above. Zod for validation. FE: JS + plain CSS.
- BE is module-based: `BE/src/modules/<feature>/{routes,validators,controllers,services,repos,models}`; shared code in `src/{config,middlewares,utils}`; routes mounted in `src/routes/index.js`.
- Flow: route -> validate (zod) -> controller -> service (business logic) -> repo (Mongoose only). Errors via `ApiError`, Express 5 catches async errors.
- Workflow: one feature at a time; user tests it, then we move on.

## Feature progress
1. [done] Auth — `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` (JWT Bearer)
2. [done] Student Profile — `PUT /api/users/me`, `GET /api/users/:id`; FE: `/profile` (edit, tag inputs), `/students/:id` (view)
- Roles: `user` and `admin` (`BE/src/constants/roles.js`). Admin = `ADMIN_EMAIL` in BE/.env (raaza.zaakir@gmail.com), synced on register/login; everyone else is `user`. `authorize(...roles)` middleware.
3. [done] Admin — `GET /api/admin/stats`, `GET /api/admin/users?q=`, `DELETE /api/admin/users/:id`; FE `/admin` (admins only)
4. [done] Skill Marketplace + Search/Filter � GET /api/skills, /api/skills/categories, /api/students (q, category, skill, type, page); catalog in BE/src/modules/skills/data/catalog.js; FE: / (Marketplace, URL-param filters). Seed: `npm run seed` in BE (12 demo students @taleemlink.demo, password password123; Ayesha/Bilal = paper's Student A/B). Public profile hides email.
5. [done] Skill Matching — GET /api/matches?type=mutual|all, GET /api/matches/:userId (fuzzy matcher in BE/src/modules/matches/utils/skillMatcher.js; mutual 50-100%, partial <=45%); FE /matches + match box on student profile
- **Skills are their own collection** (`Skill`: name, canonical `key`, category). Users hold ObjectId refs in `offeredSkills`/`desiredSkills`. `PUT /users/me` still accepts skill *names*; `resolveSkillIds()` find-or-creates them (variants like "Graphic Design"/"Graphic Designing" collapse via `skillKey`). APIs return skills as `{id,name,category}`. Matching compares skill ids. Scripts: `npm run seed`, `migrate:skills`, `fix:skills`.
6. [done] Exchange Requests — POST /api/exchanges, GET /api/exchanges?box=incoming|outgoing|all&status=, GET /api/exchanges/summary, GET /api/exchanges/:id, PATCH /api/exchanges/:id/status {action: accept|reject|cancel|complete}. Rules in exchange.service.js TRANSITIONS (recipient accepts/rejects, requester cancels, either completes). FE: RequestModal (from Matches + student profile), /exchanges page, navbar badge for incoming pending. Next: Exchange Dashboard (stats/tabs), then AI features, README.
7. [done] Exchange Dashboard — FE /dashboard (stat cards, tabs Pending/Active/Completed/Closed; pending split into received/sent); replaces /exchanges page. Uses GET /api/exchanges.
8. [done] Admin exchange control — `GET /api/admin/exchanges?status=`, `PATCH /api/admin/exchanges/:id/status {status}` (any status); FE Admin > Exchanges tab.
9. [done] AI (BE/src/modules/ai) — `POST /api/ai/suggest-skills | request-message | match-insight` via **OpenRouter** (plain fetch, `llm.service.js`; env `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` default openai/gpt-4o-mini). ANY failure/no key -> rule-based fallback; responses carry `source: "ai"|"fallback"`. FE: Profile "Suggest skills", RequestModal "Write it for me", StudentProfile "Why is this a good match?".
10. [done] Ratings — `POST /api/reviews`, `GET /api/reviews/user/:id` (avg, count, completedSwaps); only after completed exchange, one per person. FE: ReviewModal on Dashboard cards; rating + reviews on student profile.
11. [done] Contact reveal — `User.phone`; exchange responses include other party's email/phone ONLY when status is accepted/completed; public profile never shows email/phone.
12. [done] UI redesign — warm teal design system (CSS vars in FE/src/index.css), Plus Jakarta Sans (@fontsource), Font Awesome icons only (no emoji/AI icons) via `components/Icon.jsx`; `Avatar` (gradient by name), `EmptyState`, `AuthLayout` (split login/register), category icons in `utils/categories.js`, mobile bottom tab bar. Dark mode = swap CSS variables (todo).
13. [done] Email OTP verification � register creates an UNVERIFIED user and emails a 6-digit code (HMAC-hashed, 10 min TTL, 5 attempts, 60s resend cooldown); NO token until POST /auth/verify-email; POST /auth/resend-otp; login of unverified user -> 403 code EMAIL_NOT_VERIFIED + new code. Existing users migrated with npm run migrate:verified. FE: /verify-email (OtpInput). Emails: nodemailer, SMTP_* in BE/.env; with SMTP_HOST empty, emails are printed to the server console.
14. [done] Email notifications (notifications module) � new request -> recipient; accepted/rejected -> requester; cancelled -> recipient; completed -> other party; admin status change -> both. Fire-and-forget (never blocks the request).
15. [done] One active swap per pair — POST /exchanges returns 409 ACTIVE_SWAP_EXISTS if an accepted swap exists between the two users (either direction); GET /exchanges/summary returns activePartnerIds; FE hides "Request swap" (MatchCard, StudentProfile) and shows "Swap in progress" via hooks/useActivePartners. Request is allowed again after the swap is completed.
