# AI-Powered Customer Enquiry Assistant for Call Centers
### Technical Documentation — Soutenance Reference

---

## 1. Project Overview

This project is a full-stack, AI-powered call center analytics platform. It allows call center employees and managers to:

- Upload recorded customer calls (audio files)
- Automatically transcribe speech to text using Google Speech Recognition
- Automatically analyze transcripts using a local Large Language Model (LLM via Ollama)
- View AI-generated quality evaluations: star rating, explanation, strengths, weaknesses, and improvement suggestions
- Monitor team performance through a live analytics dashboard
- Manage employees and their assigned calls

The system is split into two fully independent applications: a **React frontend** (Vite) and a **FastAPI backend** (Python), communicating over a REST API.

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        FRONTEND                         │
│          React 19 + Vite  (localhost:5173)              │
│                                                         │
│  Pages: Dashboard | CallAnalytics | MyWork | Team       │
│  Components: Sidebar, Navbar, Charts, DataTable...      │
│  State: ThemeContext, SidebarContext                     │
└──────────────────────┬──────────────────────────────────┘
                       │  REST API (JSON over HTTP)
                       │  Authorization: Bearer <JWT>
┌──────────────────────▼──────────────────────────────────┐
│                        BACKEND                          │
│         FastAPI + Uvicorn  (localhost:8000)             │
│                                                         │
│  Routers:  /auth  /employees  /calls                    │
│  Services: user | employee | call | stt | llm           │
│  Auth:     JWT (HS256) via python-jose                  │
└───────┬──────────────────────────┬──────────────────────┘
        │                          │
┌───────▼───────┐        ┌─────────▼────────────┐
│   SQLite DB   │        │   Ollama LLM Server  │
│  db.sqlite3   │        │  localhost:11434      │
│  (SQLAlchemy) │        │  Model: llama3        │
└───────────────┘        └──────────────────────┘
                                   ▲
                          ┌────────┴─────────┐
                          │  Google STT API  │
                          │  (via internet)  │
                          └──────────────────┘
```

---

## 3. Frontend Details

### Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| Vite | 8.0 | Build tool and dev server |
| React Router DOM | 7.13 | Client-side routing |
| Recharts | 3.8 | Line, Bar, Pie charts |
| React Icons (HI2) | 5.6 | Icon library |
| Framer Motion | 12.38 | Animations |
| @hello-pangea/dnd | 18.0 | Drag and drop |

### Project Structure

```
frontend/employee dashboard/src/
├── App.jsx                     # Root router + provider tree
├── main.jsx                    # ReactDOM entry point
├── context/
│   ├── ThemeContext.jsx         # Dark/light mode state (localStorage)
│   └── SidebarContext.jsx       # Collapsed/mobile sidebar state
├── hooks/
│   └── useScrollReveal.js       # IntersectionObserver scroll animation hook
├── data/
│   └── dummyData.js             # Static demo data for charts and tables
├── components/
│   ├── layout/
│   │   ├── Layout.jsx           # Shell: Sidebar + Navbar + <Outlet>
│   │   ├── Sidebar.jsx          # Navigation panel (collapsible + mobile overlay)
│   │   └── Navbar.jsx           # Top bar: search, theme toggle, notifications
│   └── ui/
│       ├── Button.jsx           # Reusable button (primary/secondary/ghost)
│       ├── Card.jsx             # Content card with optional header/action
│       ├── Badge.jsx            # Status pill (success/warning/danger/neutral)
│       ├── StatCard.jsx         # KPI card with trend indicator
│       ├── DataTable.jsx        # Sortable, searchable, paginated table
│       ├── ChartContainer.jsx   # Chart wrapper with tab support
│       ├── TriangleSTT.jsx      # Live STT demo widget (rotating transcripts)
│       ├── SquareAnalytics.jsx  # 4 analytics breakdown cards
│       ├── FloatingWidget.jsx   # Floating help FAB button
│       ├── NotificationPanel.jsx # Bell dropdown with dismiss support
│       └── CursorEffect.jsx     # Custom animated cursor trail
└── pages/
    ├── Dashboard.jsx            # Home: STT widget + analytics squares
    ├── CallAnalytics.jsx        # Charts: trends, sentiment, topics, calls table
    ├── MyWork.jsx               # Employee KPI metrics
    ├── Team.jsx                 # Team cards + agent roster table
    └── Settings.jsx             # Tabbed settings: Profile, Appearance, etc.
```

### Routing

| Path | Page | Description |
|---|---|---|
| `/` | Dashboard | Live STT demo + quick analytics |
| `/call-analytics` | CallAnalytics | Full chart suite + recent calls table |
| `/my-work` | MyWork | Personal employee KPI stats |
| `/team` | Team | Team cards + sortable roster table |

### Key UI Patterns

- **RevealSection**: Every section uses `useScrollReveal()` to animate in when scrolled into view
- **ThemeContext**: Persists dark/light preference to `localStorage`; applies `data-theme` attribute on `<html>`
- **CursorEffect**: A dot + lagging ring follow the mouse using `requestAnimationFrame` with spring interpolation (hidden on touch devices)
- **DataTable**: Client-side search, sort, and pagination — no backend calls needed

---

## 4. Backend Details

### Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| FastAPI | 0.104.1 | REST API framework |
| Uvicorn | 0.24.0 | ASGI server |
| SQLAlchemy | 2.0.23 | ORM + database abstraction |
| Pydantic v2 | 2.5.0 | Request/response validation |
| python-jose | 3.3.0 | JWT encoding/decoding (HS256) |
| bcrypt | 3.2.2 | Password hashing |
| SpeechRecognition | — | Google STT API wrapper |
| pydub | — | Audio format conversion (requires FFmpeg) |
| requests | — | HTTP client for Ollama API calls |
| python-dotenv | 1.0.0 | `.env` file loading |
| python-multipart | 0.0.6 | Multipart file upload parsing |

### Project Structure

```
backend/
├── app/
│   ├── main.py                  # FastAPI app, lifespan, CORS, routers
│   ├── database.py              # SQLAlchemy engine, SessionLocal, Base
│   ├── deps.py                  # get_db(), get_current_user(), require_super_admin()
│   ├── core/
│   │   ├── config.py            # Settings class (env vars + defaults)
│   │   ├── auth.py              # JWT create/decode
│   │   └── security.py         # bcrypt hash/verify
│   ├── models/
│   │   ├── user.py              # users table
│   │   ├── employee.py          # employees table
│   │   └── call_record.py       # call_records table
│   ├── schemas/
│   │   ├── user.py              # UserCreate, UserLogin, UserOut, TokenResponse
│   │   ├── employee.py          # EmployeeCreate, EmployeeUpdate, EmployeeOut
│   │   └── call_record.py       # CallRecordCreate, CallRecordOut
│   ├── routes/
│   │   ├── auth.py              # POST /auth/register, /auth/login, GET /auth/me
│   │   ├── employee.py          # CRUD /employees
│   │   └── calls.py             # POST /calls/analyze, GET /calls/...
│   └── services/
│       ├── user_service.py      # get_user_by_email, create_user
│       ├── employee_service.py  # CRUD business logic for employees
│       ├── call_service.py      # call CRUD + dashboard stats aggregation
│       ├── stt_service.py       # Audio → text (Google STT + pydub)
│       └── llm_service.py       # Text → AI analysis (Ollama LLM)
├── creat_super_admin.py         # Standalone admin seed script
├── requirements.txt
└── db.sqlite3                   # SQLite database file (auto-created)
```

### Application Startup (lifespan)

On every server start, FastAPI executes:
1. `Base.metadata.create_all(bind=engine)` — creates all tables if they don't exist
2. `seed_super_admin()` — creates the default admin account if not present
3. Registers CORS middleware and all route modules

---

## 5. Database Schema

The system uses **SQLite** via SQLAlchemy ORM. Three tables are defined.

### `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, auto-increment | Unique identifier |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL, indexed | Login email |
| `hashed_password` | VARCHAR(255) | NOT NULL | bcrypt hash |
| `full_name` | VARCHAR(255) | nullable | Display name |
| `role` | VARCHAR(50) | NOT NULL, default=`user` | `user` or `super_admin` |
| `created_at` | DATETIME | server default=now() | Creation timestamp |
| `updated_at` | DATETIME | auto-updated on change | Last update timestamp |

### `employees`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, auto-increment | Unique identifier |
| `name` | VARCHAR(255) | NOT NULL | Full name |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL, indexed | Contact + login email |
| `department` | VARCHAR(255) | nullable | Department name |
| `position` | VARCHAR(255) | nullable | Job title |
| `salary` | FLOAT | nullable | Monthly salary |
| `phone` | VARCHAR(50) | nullable | Contact number |
| `status` | VARCHAR(50) | NOT NULL, default=`active` | `active`, `inactive` |
| `hashed_password` | VARCHAR(255) | nullable | bcrypt hash (for login) |
| `created_at` | DATETIME | server default=now() | Creation timestamp |
| `updated_at` | DATETIME | auto-updated | Last update timestamp |

### `call_records`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PK, auto-increment | Unique identifier |
| `user_id` | INTEGER | FK → users.id, NOT NULL | Who submitted the call |
| `employee_id` | INTEGER | nullable, indexed | Employee being evaluated |
| `visitor_name` | VARCHAR(255) | nullable | Name of the customer |
| `audio_path` | VARCHAR(255) | nullable | Path to the uploaded audio |
| `duration` | VARCHAR(50) | nullable | Call duration string (e.g. `5m 12s`) |
| `status` | VARCHAR(50) | default=`Completed` | `Pending`, `Completed`, `Failed` |
| `transcript` | TEXT | nullable | Cleaned text from STT |
| `rating` | INTEGER | nullable | AI rating 1–5 |
| `explanation` | TEXT | nullable | AI rating explanation |
| `strengths` | TEXT | nullable | JSON array string |
| `weaknesses` | TEXT | nullable | JSON array string |
| `suggestions` | TEXT | nullable | JSON array string |
| `created_at` | DATETIME | server default=now() | Creation timestamp |

> **Note on JSON columns:** SQLite does not support native array types. The `strengths`, `weaknesses`, and `suggestions` fields store Python lists serialized as JSON strings (e.g. `'["Good tone", "Clear speech"]'`). The service layer handles serialization/deserialization transparently.

### Entity Relationships

```
users ──< call_records
           │
           └── employee_id (soft reference to employees.id — no FK constraint)
```

---

## 6. AI / LLM Integration

The AI pipeline is fully local and runs in two sequential stages per call:

### Stage 1 — Speech-to-Text (STT)

**File:** `app/services/stt_service.py`

| Aspect | Detail |
|---|---|
| Library | `SpeechRecognition` + `pydub` |
| Engine | Google Speech Recognition (free tier, requires internet) |
| Input formats | `.wav`, `.mp3`, `.m4a`, `.ogg`, `.flac`, `.webm` |
| Conversion | Non-WAV files converted to WAV via `pydub` (uses bundled FFmpeg) |
| Retry logic | Up to 3 attempts with 1.0–1.2 s back-off on network errors |
| Cleanup | Temporary WAV files deleted in the `finally` block |

**Flow:**
```
Audio file (any format)
  → _convert_to_wav_if_needed()   [pydub + FFmpeg]
  → sr.Recognizer().record()      [load into memory]
  → recognizer.recognize_google() [Google STT API]
  → str transcript
```

### Stage 2 — LLM Quality Analysis

**File:** `app/services/llm_service.py`

| Aspect | Detail |
|---|---|
| LLM runtime | Ollama (local server, `localhost:11434`) |
| Model | `llama3` (configurable) |
| API format | `POST /api/generate` with `"format": "json"` |
| Context window | 1024 tokens |
| Temperature | 0.2 (low, for deterministic output) |
| Fallback | Rule-based keyword + word-count scoring if Ollama is unavailable |

**Prompt output schema (enforced JSON):**
```json
{
  "clean_transcript": "...",
  "rating": 4,
  "explanation": "...",
  "strengths":   ["...", "..."],
  "weaknesses":  ["...", "..."],
  "suggestions": ["...", "..."]
}
```

**Fallback scoring rules (when LLM is offline):**
- Starts at neutral score of 3
- +1 for polite keywords (`please`, `thank you`, `let me help`)
- -1 for negative keywords (`don't know`, `impossible`, `cannot help`)
- -1 for very short calls (< 12 words)
- +1 for detailed calls (> 60 words)
- Clamped to range [1, 5]

### Background Processing Architecture

When a call is uploaded, the route returns immediately with a `Pending` record. Processing runs non-blocking in a thread pool:

```
POST /calls/analyze
  │
  ├── Save audio to disk (UPLOAD_DIR)
  ├── INSERT call_record with status="Pending"
  ├── return Pending record to client  ← fast response
  │
  └── [BackgroundTasks thread]
        ├── speech_to_text(audio_path)
        ├── analyze_text(transcript)
        └── UPDATE call_record: status="Completed", transcript, rating, ...
```

---

## 7. API Communication

### Authentication

All protected routes require:
```
Authorization: Bearer <access_token>
```

Tokens are issued at login and expire after 120 minutes (configurable).

### API Endpoints

#### Authentication — `/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create a new user account |
| `POST` | `/auth/login` | Public | Login, receive JWT token |
| `GET` | `/auth/me` | Bearer | Get current user's profile |

#### Employees — `/employees`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/employees/` | Public | List all employees |
| `GET` | `/employees/{id}` | Public | Get employee by ID |
| `POST` | `/employees/` | Bearer | Create employee + user account |
| `PUT` | `/employees/{id}` | Bearer | Partial update of employee |
| `DELETE` | `/employees/{id}` | Bearer | Delete employee |

#### Calls — `/calls`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/calls/analyze` | Bearer | Upload audio → STT + LLM analysis |
| `GET` | `/calls/history/me` | Bearer | Current user's call history |
| `GET` | `/calls/history/employee/{id}` | Bearer | Calls for a specific employee |
| `GET` | `/calls/history/all` | super_admin | All calls in the system |
| `GET` | `/calls/dashboard/stats` | Bearer | Dashboard stats + leaderboard |
| `GET` | `/calls/{call_id}` | Bearer | Single call record details |

#### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server health check |

### Request/Response Example

**Login:**
```json
POST /auth/login
{
  "email": "azizlatrache5@gmail.com",
  "password": "aziz1234"
}

Response:
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": 1, "email": "...", "role": "super_admin" }
}
```

**Upload call:**
```
POST /calls/analyze
Content-Type: multipart/form-data

file=<audio.mp3>
employee_id=3
visitor_name=John Doe
duration=5m 12s

Response:
{
  "id": 42,
  "status": "Pending",
  "transcript": "",
  "rating": 0,
  ...
}
```

---

## 8. Security

| Concern | Implementation |
|---|---|
| **Password storage** | bcrypt (12 rounds) — passwords never stored in plain text |
| **Authentication** | JWT (HS256), signed with a secret key, 120 min expiry |
| **Authorization** | Role-based: `user` (employee) and `super_admin` (manager) |
| **Token transport** | `Authorization: Bearer` header — never in URLs or cookies |
| **Error responses** | 401 always returns the same message to prevent user enumeration |
| **CORS** | Restricted to known frontend origins (configurable list) |
| **Environment secrets** | `SECRET_KEY`, `SUPER_ADMIN_PASSWORD` loaded from `.env` file |
| **Input validation** | Pydantic v2 validates all request bodies before reaching business logic |
| **SQL injection** | Prevented by SQLAlchemy ORM parameterized queries |

> **Production note:** The default `SECRET_KEY` in `config.py` must be replaced with a strong random string before deployment.

---

## 9. Dependencies

### Backend (`requirements.txt`)

```
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
bcrypt==3.2.2
python-jose[cryptography]==3.3.0
pydantic[email]==2.5.0
python-dotenv==1.0.0
python-multipart==0.0.6
passlib[bcrypt]==1.7.4
httpx
SpeechRecognition
pydub
requests
```

### Frontend (`package.json`)

```json
"dependencies": {
  "react":            "^19.2.4",
  "react-dom":        "^19.2.4",
  "react-router-dom": "^7.13.2",
  "recharts":         "^3.8.1",
  "react-icons":      "^5.6.0",
  "framer-motion":    "^12.38.0",
  "@hello-pangea/dnd":"^18.0.1"
},
"devDependencies": {
  "vite":              "^8.0.1",
  "@vitejs/plugin-react": "^6.0.1",
  "eslint":            "^9.39.4"
}
```

### External Requirements

| Requirement | Purpose | Install |
|---|---|---|
| **FFmpeg** | Audio format conversion (mp3 → wav) | Bundled in project or system PATH |
| **Ollama** | Local LLM runtime | [ollama.com](https://ollama.com) |
| **llama3 model** | AI analysis model | `ollama pull llama3` |
| **Internet access** | Google Speech Recognition API | Required for STT |

---

## 10. How to Run the Project

### Prerequisites

- Python 3.11+
- Node.js 18+
- FFmpeg (bundled in project or on PATH)
- Ollama installed and the `llama3` model pulled

### Step 1 — Start Ollama

```bash
ollama serve
ollama pull llama3
```

### Step 2 — Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`  
Interactive docs (Swagger UI) at `http://localhost:8000/docs`

> The super admin account is automatically created on first startup.

### Step 3 — Frontend

```bash
cd "frontend/employee dashboard"

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The dashboard will be available at `http://localhost:5173`

### Step 4 — Verify

1. Open `http://localhost:8000/health` → should return `{"status": "ok"}`
2. Open `http://localhost:5173` → the dashboard should load
3. Open `http://localhost:8000/docs` to explore all API endpoints interactively

### Environment Variables (optional `.env` in `/backend`)

```env
DATABASE_URL=sqlite:///./db.sqlite3
SECRET_KEY=your-very-strong-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=120
SUPER_ADMIN_EMAIL=admin@yourdomain.com
SUPER_ADMIN_PASSWORD=your-secure-password
```

---

## 11. Conclusion

The **AI-Powered Customer Enquiry Assistant for Call Centers** demonstrates a complete, production-oriented full-stack architecture:

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 19 + Vite | Analytics dashboard and user interface |
| Backend | FastAPI + SQLAlchemy | REST API, business logic, auth |
| Database | SQLite | Persistent storage for users, employees, calls |
| STT | Google Speech Recognition + pydub | Audio → transcript conversion |
| LLM | Ollama + llama3 | AI-driven call quality evaluation |
| Auth | JWT (HS256) + bcrypt | Secure, stateless authentication |

**Key design decisions:**

- **Non-blocking analysis:** Using FastAPI's `BackgroundTasks` ensures audio upload returns immediately without blocking the client, even though STT + LLM processing can take 30–60 seconds.
- **Graceful fallback:** If Ollama is offline, a deterministic rule-based scoring engine automatically replaces the LLM, preventing crashes in production.
- **Local-first AI:** All LLM inference runs on the developer's machine via Ollama, ensuring data privacy — no transcript ever leaves the local network.
- **Clean separation of concerns:** Routes only handle HTTP concerns; all business logic lives in service modules; database access is isolated in models and service functions.
- **Presentation-ready codebase:** The code is commented, structured consistently, and refactored for readability — making it suitable for both technical review and live soutenance demonstration.
