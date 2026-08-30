# IPOVerdict — Know Before You Apply

A lean IPO tracking and analysis platform: live/upcoming/listed IPO status, real subscription numbers, grey market premium, an interactive allotment-chance calculator, expert opinions, and a transparent Apply/Neutral/Avoid verdict — built as a cleaner, more focused alternative to sites like IPO Gyani.

## Testing status (please read before your interview)

Same constraint as my other projects: this was built with **no internet access**, so I couldn't `npm install` either side or connect to a real MongoDB instance. Here's exactly what was verified:

| Part | Status |
|---|---|
| `server/utils/ipoMath.js` — allotment chance, KPI health, prediction, verdict | ✅ **Actually executed and tested.** Two of the five formulas were checked against your reference screenshots and match exactly: 21.38x subscription → 4.68% allotment chance, ₹825cr × 35% = ₹288.75cr retail issue size |
| `client/src/utils/ipoMath.js` (ES module copy, powers the live calculator) | ✅ Tested separately — confirmed identical output to the server copy |
| All backend files (`models/`, `controllers/`, `middleware/`, `routes/`, `server.js`, `seed.js`) | ✅ Syntax-checked with `node --check` |
| Anything touching MongoDB or JWT | ⚠️ Written against standard Mongoose/JWT patterns, but not run end-to-end |
| Every React/JSX file | ⚠️ Written carefully, but genuinely not run — no way to syntax-check JSX without `npm install` |

**Before this goes on your resume:** run it (see Getting Started), fix what comes up, and be ready to explain the formulas in `ipoMath.js` in your own words — that file is the actual product, and it's the first thing a good interviewer will ask you to walk through.

## The core idea: explainable formulas, not a black-box "AI"

Your brief asked for "AI Prediction of GMP" and a "Final Conclusion: Apply or Avoid." There's no free, real historical IPO dataset available to train an actual model on, so instead of faking one, `server/utils/ipoMath.js` implements **five small, documented, testable functions**:

1. **Allotment chance** — the real SEBI retail-lottery approximation (oversubscribed X times → roughly 1/X chance)
2. **KPI Health** — a plain average of 5 admin-rated sub-factors (financials, valuation, promoter reputation, industry outlook, anchor investor support)
3. **Retail issue size** — total issue size × retail quota %
4. **"AI" listing-gain prediction** — starts from the current GMP and nudges it up/down by a bounded amount based on subscription demand and KPI health
5. **Apply/Neutral/Avoid verdict** — a weighted 0–100 "conviction score" (40% GMP, 35% subscription, 25% KPI health) mapped to a verdict, with plain-language reasons

**Say this plainly in interviews**: "I designed an explainable rule-based scoring system instead of calling an opaque model I couldn't train or verify." That's a legitimate, defensible engineering decision — not a shortcut.

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs

Deliberately **not** included, to keep this lean: Cloudinary (logos are just pasted image URLs), Nodemailer (no password-reset flow — single seeded admin), file uploads, multi-role auth (only one role: admin), pagination/skeleton loaders (the IPO list is small by nature; add these if the dataset grows large).

## Project Structure

```
IPOVerdict/
├── client/                        # React frontend (Vite)
│   └── src/
│       ├── components/            # Navbar, Footer, IPOCard, StatusBadge,
│       │                          # VerdictBadge, SubscriptionTable,
│       │                          # AllotmentCalculator, ExpertOpinionCard
│       ├── context/AuthContext.jsx
│       ├── services/api.js
│       ├── utils/ipoMath.js       # tested — see above
│       ├── pages/
│       │   ├── Home.jsx           # grouped IPO listing
│       │   ├── IPODetails.jsx     # the main product page
│       │   └── admin/             # Login, Dashboard, IPOForm, IPOManage
│       └── App.jsx
│
├── server/                        # Express backend
│   ├── config/db.js
│   ├── models/                    # IPO, Subscription, ExpertOpinion, Admin
│   ├── middleware/                # auth (JWT), errorHandler
│   ├── controllers/                # ipo, subscription, expertOpinion, auth
│   ├── routes/
│   ├── utils/ipoMath.js            # tested — see above
│   ├── seed.js                     # creates admin + 3 demo IPOs
│   └── server.js
│
├── package.json                    # root: `npm run dev` starts both
└── README.md
```

## Data Model

- **IPO** — company info, type (mainboard/sme), status (upcoming/live/closed/listed), dates, price band, lot size, issue size, reservation quota, KPI sub-scores, current GMP
- **Subscription** — one document per category per IPO (retail, qib, nii, bnii, snii, employee, total)
- **ExpertOpinion** — admin-curated reviews (source, type, sentiment, snippet, link) — manual entry, since there's no free API to scrape this from
- **Admin** — single-role content-management account

## API Endpoints

**Auth** (`/api/auth`) — `POST /login`, `POST /create-admin` (protected)

**IPOs** (`/api/ipos`) — `GET /` (filter by `status`/`type`), `GET /:id` (full detail with computed fields), `POST /`, `PUT /:id`, `DELETE /:id` (all writes protected)

**Subscriptions** (`/api/subscriptions`) — `GET /:ipoId`, `PUT /:ipoId/:category` (protected, upsert)

**Expert Opinions** (`/api/expert-opinions`) — `GET /:ipoId`, `POST /` (protected), `DELETE /:id` (protected)

## Getting Started

### 1. Backend

```bash
cd IPOVerdict/server
npm install
cp .env.example .env
```

Fill in `MONGO_URI` (a free MongoDB Atlas cluster works fine) and `JWT_SECRET` in `.env`. Set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` to whatever you want your admin login to be, then:

```bash
npm run seed    # creates the admin account + 3 demo IPOs
npm run dev
```

Visit `http://localhost:5000/api/health` to confirm it's running.

### 2. Frontend

```bash
cd IPOVerdict/client
npm install
cp .env.example .env
npm run dev
```

Visit `http://localhost:5173`. Log in at `/admin/login` with the credentials you set in `.env` to manage IPOs.

### 3. Or run both together

```bash
npm install
npm run dev
```

## Known simplifications (good to mention proactively)

- The prediction/verdict weights (40/35/25, etc.) are reasonable starting points, not empirically fitted — a real version would backtest them against actual historical listing-day gains.
- No pagination on the IPO list — fine for a demo-scale dataset, would need it if this tracked hundreds of IPOs.
- Expert opinions are entered manually by the admin; there's no scraper or news API integration.
- Subscription numbers must be updated by the admin manually during an IPO's open days — no live data feed.

## Future Improvements

- Backtest and calibrate the prediction/verdict formula weights against real historical IPO outcomes.
- Add a watchlist/notification feature for logged-in visitors (would need to add a visitor account system, currently only admins have accounts).
- Add pagination once the IPO count grows.
- Integrate a real (likely paid) IPO data API to reduce manual admin entry.
