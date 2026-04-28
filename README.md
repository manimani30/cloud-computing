# Cloud PPT to Quiz Generator

Beginner-friendly full stack app that uploads a `.pptx`, extracts slide text with Python, generates MCQs, runs a timed quiz, and saves leaderboard scores.

## Project Structure

- `frontend` - React app (Vite)
- `backend` - Node.js + Express APIs
- `python-service` - Flask + `python-pptx` extraction service
- `sample-data/sample-cloud-ppt.pptx` - sample PPT for testing upload

## 1) Run Python Service

```bash
cd python-service
python -m venv venv
venv\Scripts\pip install -r requirements.txt
venv\Scripts\python app.py
```

Runs on `http://localhost:5001`.

## 2) Run Backend

```bash
cd backend
copy .env.example .env
npm install
npm run start
```

Runs on `http://localhost:5000`.

### Backend APIs

- `POST /upload` (form-data key: `pptFile`)
- `POST /generate-quiz`
- `POST /submit-score`
- `GET /leaderboard`
- `GET /user-stats/:username`
- `GET /badges/:username`
- `GET /analytics/:username`

## 3) Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

If backend is hosted elsewhere, create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:5000
```

## How Components Connect

1. Frontend uploads `.pptx` to backend `POST /upload`.
2. Backend stores file locally and sends file path to Python `POST /extract-text`.
3. Python extracts all slide text and returns `{ "text": "..." }`.
4. Frontend sends text to `POST /generate-quiz`.
5. Frontend runs quiz (10 sec/question), calculates score.
6. Frontend submits score to `POST /submit-score`.
7. Leaderboard page pulls `GET /leaderboard`.
8. Dashboard/Analytics pages pull `GET /user-stats` and `GET /analytics`.

## New Enhanced Features

- Dark mode toggle with saved preference
- Dashboard cards (total quizzes, highest score, average accuracy, level)
- Gamification: XP, streak bonus, level, badges
- Badge popup and weak-topic recommendation on result page
- Analytics charts (bar + pie) using `recharts`
- Skip question once, progress bar, animated timer bar, difficulty badge
- PDF report export using `jspdf`

## Database Notes

- Current: MongoDB if available (`MONGODB_URI`), otherwise in-memory fallback.
- Score model:
  - `username: String`
  - `score: Number`
  - `date: Date`

## Azure Deployment Preparation

- **Frontend**: Deploy `frontend/dist` to Azure Static Web Apps.
- **Backend**: Move Express APIs into Azure Functions (or App Service if preferred).
- **Python Service**: Deploy Flask app as Azure Function (Python) or Container App.
- **File Storage**: Replace local uploads with Azure Blob Storage.
- **Database**: Replace MongoDB local URI with Azure Cosmos DB (Mongo API).
- **Config**: Put URLs/connection strings into environment variables in Azure.

## Optional AI Upgrade

Swap the simple generator in `backend/src/quizGenerator.js` with OpenAI-based MCQ generation for better quality questions.
