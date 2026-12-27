# Architecture

```
Phone / desktop browser
        │  (React 19 + Vite + Tailwind)
        ▼
  ┌───────────────────────────┐
  │  frontend  (Vercel /     │
  │  GitHub Pages demo)      │
  └─────────────┬─────────────┘
                │  JSON + JWT
                ▼
  ┌───────────────────────────┐
  │  backend  (FastAPI)       │
  │  auth · reports · reviews │
  │  engineers · admin        │
  └───────┬──────────┬────────┘
          │          │
          ▼          ▼
   PostgreSQL     ml/ (Random Forest)
   (Neon)         features.py → 22 features
                  khanak_rf.joblib
```

## Request flow for a new report

1. `POST /api/auth/login` → JWT
2. `POST /api/predict` (wav) → `{verdict, confidence}` — done 2–3 times, once per tap
3. `POST /api/reports` with the tap results → consensus verdict (majority + average confidence)
4. `POST /api/reports/{id}/photos` × up to 6
5. A verified engineer opens `GET /api/engineers/queue`, then `POST /api/reports/{id}/review`
6. Admin verifies engineers via `GET/POST /api/admin/verifications`

## Data model

- **users** — id, name, email, phone, password_hash, role, is_verified
- **engineer_profiles** — degree, branch, college, grad_year, certificate_url, iei_no, linkedin, status
- **bridges** — name, city, area, lat, lng, material
- **reports** — code, bridge_id, user_id, material, problem_text, ai_verdict, ai_confidence, final_verdict, status
- **report_photos** — report_id, url, caption, sort_order
- **report_audio** — report_id, verdict, confidence, duration
- **reviews** — report_id, engineer_id, agrees_with_ai, severity, comment, recommended_action
- **report_status_history** — old_status, new_status, changed_by, note
- **audit_log** — actor_id, action, target, meta

## Report status lifecycle

`submitted → ai_screened → under_review → verified → repair_scheduled → repaired → closed`

If the engineer disagrees with the AI verdict, the report becomes `disputed`.

## Demo mode

When `VITE_API_URL` is empty, `src/api/client.js` routes every call to `src/api/demo.js`
(localStorage). Audio is analysed in the browser with a zero-crossing-rate heuristic, so the
GitHub Pages build still responds to a real tap recording without any server.
