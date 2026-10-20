# CivicBihar

CivicBihar is organized as two separate applications:

- `frontend/`: React, TypeScript, and Vite dashboard.
- `backend/`: FastAPI service with a SQLite database and dataset importer.

## Run locally

Requires Node.js and Python 3.10 or later. Start the backend and frontend in
separate terminals from the project root.

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app:app --reload --port 8000
```

The API documentation is at `http://127.0.0.1:8000/docs`. SQLite is created at
`backend/civicbihar.db` by default. Set `CIVICBIHAR_DB` to change its location.
For optional hosted AI analysis, set `GEMINI_API_KEY` in the backend terminal
before starting Uvicorn. In PowerShell, run `$env:GEMINI_API_KEY = "your-key"`
in the backend terminal; optionally set `GEMINI_MODEL` (default
`gemini-flash-latest`). Never put the key in frontend configuration or commit it.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. Vite proxies `/api` requests to
`http://127.0.0.1:8000`; copy `frontend/.env.example` to `frontend/.env.local`
to override `CIVICBIHAR_API_URL`. For a direct API connection instead of the
proxy, set `VITE_API_BASE_URL`.

The app opens in **Demo mode**, a guided walkthrough using the official query
terms, backend rule-based analysis, and clearly labelled illustrative sample
posts. Demo analysis is stateless; changing a sample issue's status only updates
the browser session. Choose **Explore app** to access all existing screens. That
mode is labelled as a prototype because most legacy dashboards still use mock
data. The **Imported Dataset Reports** screen reads and updates actual imported
records through the Python API. It can also explicitly send report text to
Google Gemini for contextual sentiment, severity/urgency estimates, and
meaning-based duplicate grouping (50 records per batch). Selected
JPEG/PNG/WebP/MP4/WebM/MOV files (up to 14 MB) can be sent separately for
visual analysis; media files are not retained by the backend, though the
resulting text analysis is stored with the report. Gemini requires a configured
key and network access. The Trends screen summarizes
imported report dates and Gemini results; spikes are simple 7-day count signals,
not forecasts.
Reports can be added directly from the Imported Dataset Reports screen; source,
location, and department are optional, and duplicate records are not added.

AI analysis is opt-in because report text/media is transmitted to Google. The
priority score is a transparent heuristic combining model-estimated severity
(55%), urgency (30%), and repeated reports (15%); engagement is not scored
because imported engagement data is not currently modeled. Similarity groups
are suggestions for human review, limited to each analyzed batch.

## Import dataset

Run from the project root:

```powershell
python backend\import_data.py path\to\dataset.csv
```

The importer accepts CSV, JSON, and JSONL, recognizes common text and metadata
column names, and preserves each source row. Rows without recognizable text are
skipped; repeated source IDs are ignored. Topic hints from `hashtags.txt` are
keyword matches, not AI classifications.
