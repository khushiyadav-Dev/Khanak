# Khanak — tap, listen, know

**Acoustic bridge screening.** Tap a concrete surface, record two seconds of sound, and find out if it is
solid, hollow or cracked — then let a verified engineer review it, and keep the result on a public record.

> Khanak is a screening aid, not a safety certificate. The final decision belongs to a qualified structural engineer.
> The current model is trained on synthetic tap sounds.

---

## What is in this repo

| Folder | What it is |
|---|---|
| `backend/` | FastAPI + SQLAlchemy API — auth, reports, reviews, engineer verification, admin, `/api/predict` |
| `ml/` | The acoustic model — 22 features, Random Forest, training scripts |
| `frontend/` | React 19 + Vite + Tailwind app — 10 pages, 5-step report wizard, map |
| `docs/` | Architecture notes and screenshots |

**Stack:** Python 3.12 · FastAPI · SQLAlchemy 2 · PostgreSQL (Neon) · scikit-learn · React 19 · Vite · Tailwind CSS · Leaflet · Docker · GitHub Actions

---

## Try it

### Live demo (frontend only, demo mode)

Open the GitHub Pages link. There is no backend there, so the app runs in **demo mode** — data is stored in
your browser and the audio verdict is a local heuristic.

Demo logins (password `demo1234`):

| Role | Email |
|---|---|
| Citizen | `citizen@demo.dev` |
| Verified engineer | `engineer@demo.dev` |
| Admin | `admin@demo.dev` |

### Run everything locally

```bash
# 1. ML model
cd ml
pip install -r requirements.txt
python generate_demo_data.py
python train.py

# 2. Backend
cd ../backend
pip install -r requirements.txt
uvicorn app.main:app --reload          # http://127.0.0.1:8000/docs

# 3. Frontend
cd ../frontend
npm install
cp .env.example .env                   # VITE_API_URL=http://127.0.0.1:8000
npm run dev                            # http://localhost:5173
```

---

## How it works

1. **Tap** the concrete with a small hammer or rod.
2. **Record** 2 seconds on a phone browser — or upload a `.wav` file.
3. **Features** — the loudest tap is isolated into a 0.6 s clip, then 22 sound features are extracted
   (spectral centroid, bandwidth, rolloff, peak frequency, band energies, RMS, ring time, 13 MFCCs).
4. **Verdict** — a Random Forest (300 trees) returns `Normal`, `Warning` or `Danger` with a confidence score.
5. **Review** — a verified engineer agrees or disagrees, sets a severity and recommends an action.
6. **Record** — the report, its photos, its taps and its reviews stay on the public record.

---

## Roles

| Action | Citizen | Engineer (pending) | Engineer (verified) | Admin |
|---|---|---|---|---|
| Create a report | ✅ | ✅ | ✅ | ✅ |
| See the public map | ✅ | ✅ | ✅ | ✅ |
| Write a review | — | — | ✅ | ✅ |
| Engineer verification queue | — | — | — | ✅ |
| Delete any report | — | — | — | ✅ |

Engineers must apply for verification (degree, branch, college, certificate, optional IEI number / LinkedIn).
Only an admin can approve them. Until then they can report, but cannot review.

---

## API

| Method | Path | Who | What |
|---|---|---|---|
| POST | `/api/auth/signup` | public | create an account (citizen or engineer) |
| POST | `/api/auth/login` | public | JWT token |
| GET | `/api/auth/me` | logged in | my profile |
| POST | `/api/predict` | logged in | `.wav` → verdict + confidence |
| POST | `/api/reports` | logged in | create a report (with tap results) |
| GET | `/api/reports` | public | list + filter (`status`, `material`, `area`) |
| GET | `/api/reports/{id}` | public | report detail |
| POST | `/api/reports/{id}/photos` | owner | add a photo (max 6) |
| PATCH | `/api/reports/{id}/status` | engineer / admin | change status |
| POST | `/api/reports/{id}/review` | verified engineer | add a review |
| POST | `/api/engineers/apply` | engineer | verification form |
| GET | `/api/engineers/me` | engineer | my verification status |
| GET | `/api/engineers/queue` | verified engineer | reports waiting for review |
| GET | `/api/admin/verifications` | admin | pending engineer applications |
| POST | `/api/admin/verifications/{user_id}` | admin | approve / reject |
| GET | `/api/admin/stats` | admin | dashboard numbers |

Interactive docs: `/docs` (Swagger) once the backend is running.

---

## Tests

```bash
cd backend && pytest -q
```

18 tests cover signup / login / JWT, report creation with 3-tap consensus, the photo limit, `/api/predict`
on a real WAV, the full verification → review → 409 duplicate-review flow, and admin permissions.

---

## Deploy

**Backend → Render**

- Root directory `backend`
- Build `pip install -r requirements.txt`
- Start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Env: `DATABASE_URL` (Neon), `JWT_SECRET`, `CORS_ORIGINS` (the Vercel URL)

**Frontend → Vercel**

- Root directory `frontend`
- Env: `VITE_API_URL` = the Render URL

**Frontend → GitHub Pages (demo mode)**

```bash
cd frontend
VITE_BASE=/Khanak/ npm run build
# push dist/ to the gh-pages branch
```

---

## Project layout

```
khanak/
├─ backend/
│  ├─ app/
│  │  ├─ main.py  config.py  database.py  models.py  schemas.py
│  │  ├─ security.py  deps.py
│  │  ├─ routers/   auth · reports · reviews · engineers · admin · predict
│  │  ├─ services/  audio · media
│  │  └─ ml/        features.py  khanak_rf.joblib
│  └─ tests/        18 pytest tests
├─ ml/
│  ├─ features.py  generate_demo_data.py  train.py
│  └─ models/khanak_rf.joblib
├─ frontend/
│  └─ src/
│     ├─ api/       client.js  demo.js
│     ├─ components/ Navbar Footer ReportCard VerdictBadge Waveform AudioRecorder PhotoUpload Stepper MapView ProtectedRoute
│     ├─ pages/      Home HowItWorks ReportDetail Login Signup Dashboard NewReport EngineerQueue EngineerApply Admin
│     └─ lib/audio.js
└─ docs/
```

---

## Model card

| | |
|---|---|
| Model | Random Forest, 300 trees |
| Features | 22 (9 spectral/temporal + 13 MFCCs) |
| Training data | 180 synthetic tap clips (60 per class) |
| Validation | 5-fold cross-validation + 25% held-out test |
| Result | 100% CV, 100% held-out — **synthetic data, not a real-world result** |

---

## Roadmap

- [ ] Collect 100+ real tap recordings per class and publish real accuracy
- [ ] Iron / steel bridge mode (currently labelled *experimental*)
- [ ] Cloudinary uploads for photos and audio
- [ ] Notification when an engineer reviews your report
- [ ] More Indian languages

---

## Author

**Khushi Yadav** — B.Tech CSE (AI & ML), Lucknow
GitHub: [@khushiyadav-Dev](https://github.com/khushiyadav-Dev)
