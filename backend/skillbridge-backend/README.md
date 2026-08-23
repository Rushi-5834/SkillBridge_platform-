# SkillBridge Backend

FastAPI backend for the uploaded SkillBridge React prototype.

## What is currently static in the frontend

The uploaded `SkillBridge.jsx` currently stores student, industry, academia, assessment, opportunity and analytics data in constants rather than fetching it from an API. This backend turns those flows into real persistence and REST endpoints.

## Stack

- FastAPI
- SQLAlchemy
- SQLite by default (zero-cost local prototype)
- PostgreSQL supported through `DATABASE_URL`
- JWT authentication
- scikit-learn matching
- Optional Sentence-Transformers semantic matching

## Run

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # Windows
# or: cp .env.example .env

python -m app.seed
uvicorn app.main:app --reload
```

API docs:
http://127.0.0.1:8000/docs

Health:
http://127.0.0.1:8000/health

## Demo accounts

After seeding:

- Student: `priya@skillbridge.demo` / `demo123`
- Industry: `hr@techcorp.demo` / `demo123`
- Academia: `admin@gpi.demo` / `demo123`

## Main API groups

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`

### Student
- `GET /api/student/dashboard`
- `GET /api/student/profile`
- `PUT /api/student/profile`
- `GET /api/assessment/questions`
- `POST /api/assessment/submit`
- `GET /api/student/gap-analysis`
- `GET /api/student/learning`
- `GET /api/opportunities`
- `GET /api/opportunities/{id}`
- `POST /api/opportunities/{id}/apply`
- `GET /api/applications`

### Industry
- `GET /api/industry/dashboard`
- `POST /api/industry/opportunities`
- `GET /api/industry/candidates`
- `GET /api/industry/candidates/{student_id}`
- `PATCH /api/industry/applications/{application_id}`

### Academia
- `GET /api/academia/dashboard`
- `GET /api/academia/skill-demand`
- `GET /api/academia/readiness`
- `GET /api/academia/collaborations`
- `POST /api/academia/collaborations`

## Matching logic

The prototype calculates compatibility from the student's skill levels against required opportunity skill levels. The response exposes:

- `match`
- `matched_skills`
- `skill_gaps`
- `required_skills`

By default, matching uses lightweight TF-IDF/token similarity for skill-name normalization. Set `USE_EMBEDDINGS=true` if you want Sentence-Transformers semantic similarity.

## PostgreSQL later

Change:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/skillbridge
```

and add `psycopg[binary]` to requirements.

For the SIH prototype, SQLite is enough and keeps the local build at ₹0.
