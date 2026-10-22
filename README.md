# CivicBihar

CivicBihar helps explore and review civic reports through a web dashboard. The
project has two parts:

- **Frontend** (`frontend/`): the dashboard, built with React, TypeScript, and
  Vite.
- **Backend** (`backend/`): the Python API, SQLite database, and dataset
  importer.

## Get started

You’ll need Node.js and Python 3.10 or newer. Run the backend and frontend in
separate PowerShell terminals, starting from the project folder.

### Start the backend

In the first terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app:app --reload --port 8000
```

Once it’s running, you can view the API docs at
`http://127.0.0.1:8000/docs`. The app creates its SQLite database at
`backend/civicbihar.db` by default. To use a different location, set
`CIVICBIHAR_DB`.

AI analysis is optional. To enable it, set `GEMINI_API_KEY` in this terminal
before starting the backend:

```powershell
$env:GEMINI_API_KEY = "your-key"
```

You can also set `GEMINI_MODEL`; it defaults to `gemini-flash-latest`. Keep the
key out of frontend configuration and never commit it.

### Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Then visit `http://localhost:3000`. The frontend sends `/api` requests to the
backend at `http://127.0.0.1:8000` by default. To change that proxy target, copy
`frontend/.env.example` to `frontend/.env.local` and set `CIVICBIHAR_API_URL`.
If you’re connecting directly to an API without the proxy, set
`VITE_API_BASE_URL` instead.

## Explore the app

The app opens in **Demo mode**, a guided walkthrough with labelled sample
reports and rule-based analysis. Demo mode doesn’t save changes to the
backend—changing a sample issue’s status only affects your current browser
session.

Choose **Explore app** to browse the other screens. Most of these dashboards are
still prototypes and use mock data. **Imported Dataset Reports** is connected to
the Python API and works with records you’ve imported. You can also add reports
there; source, location, and department are optional, and duplicate records
aren’t added.

The Imported Dataset Reports screen can optionally send report text to Google
Gemini for sentiment, severity, and urgency estimates, and to group similar
reports. Analysis runs in batches of up to 50 records. You can also choose
JPEG, PNG, WebP, MP4, WebM, or MOV files up to 14 MB for visual analysis. Media
files aren’t kept by the backend, but the resulting text analysis is saved with
the report. Gemini needs a configured API key and an internet connection.

AI analysis is opt-in because it sends report text or selected media to Google.
Priority scores are estimates based on severity (55%), urgency (30%), and repeat
reports (15%); engagement isn’t included. Similar-report groups are suggestions
for a person to review, and only compare reports in the same analysis batch.
The Trends screen summarizes report dates and Gemini results. Its 7-day spikes
are simple count signals, not forecasts.

## Import a dataset

From the project folder, run the importer with your CSV, JSON, or JSONL file:

```powershell
python backend\import_data.py path\to\dataset.csv
```

The importer recognizes common names for text and metadata columns and
preserves each source row. Rows without recognizable report text are skipped,
and repeated source IDs are ignored. Topic hints from `hashtags.txt` are based
on keyword matches, not AI classification.