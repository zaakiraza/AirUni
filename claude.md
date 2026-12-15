# SkillSwap — AIRICE '26 Vibe Coding Challenge

Time limit: **2 hours**, individual. Build a non-monetary marketplace where university students exchange skills.
Judged on: functionality, relevance, innovation, UI/UX, AI utilization, technical understanding.
Rules: built during the competition, no money/payments, **no secrets in the repo**, GitHub repo + README setup + demo video.

## Stack
- `BE/` — Express 5 (ESM), port 8080, cors. Persistence: JSON file (`BE/data/db.json`) — no DB setup, seeded on first run.
- `FE/` — React 19 + Vite. Add: `react-router-dom`, plain CSS (or Tailwind if quick). Proxy `/api` -> `localhost:8080` in `vite.config.js`.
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
4. [done] Skill Marketplace + Search/Filter � GET /api/skills, /api/skills/categories, /api/students (q, category, skill, type, page); catalog in BE/src/modules/skills/data/catalog.js; FE: / (Marketplace, URL-param filters). Seed: `npm run seed` in BE (12 demo students @skillswap.demo, password password123; Ayesha/Bilal = paper's Student A/B). Public profile hides email.
5. [done] Skill Matching — GET /api/matches?type=mutual|all, GET /api/matches/:userId (fuzzy matcher in BE/src/modules/matches/utils/skillMatcher.js; mutual 50-100%, partial <=45%); FE /matches + match box on student profile
- **Skills are their own collection** (`Skill`: name, canonical `key`, category). Users hold ObjectId refs in `offeredSkills`/`desiredSkills`. `PUT /users/me` still accepts skill *names*; `resolveSkillIds()` find-or-creates them (variants like "Graphic Design"/"Graphic Designing" collapse via `skillKey`). APIs return skills as `{id,name,category}`. Matching compares skill ids. Scripts: `npm run seed`, `migrate:skills`, `fix:skills`.
6. [done] Exchange Requests — POST /api/exchanges, GET /api/exchanges?box=incoming|outgoing|all&status=, GET /api/exchanges/summary, GET /api/exchanges/:id, PATCH /api/exchanges/:id/status {action: accept|reject|cancel|complete}. Rules in exchange.service.js TRANSITIONS (recipient accepts/rejects, requester cancels, either completes). FE: RequestModal (from Matches + student profile), /exchanges page, navbar badge for incoming pending. Next: Exchange Dashboard (stats/tabs), then AI features, README.
7. [done] Exchange Dashboard — FE /dashboard (stat cards, tabs Pending/Active/Completed/Closed; pending split into received/sent); replaces /exchanges page. Uses GET /api/exchanges.
