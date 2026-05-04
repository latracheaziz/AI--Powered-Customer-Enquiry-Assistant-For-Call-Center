# 📘 Technical Documentation: Intelligent Employee Analytics Platform

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Technologies Used](#3-technologies-used)
4. [Dependencies & Libraries](#4-dependencies--libraries)
5. [Installation & Setup](#5-installation--setup)
6. [API Documentation](#6-api-documentation)
7. [AI Model Integration](#7-ai-model-integration)
8. [Features Explanation](#8-features-explanation)
9. [Project Structure](#9-project-structure)
10. [Challenges & Solutions](#10-challenges--solutions)
11. [Future Improvements](#11-future-improvements)
12. [Conclusion](#12-conclusion)

---

## 1. Project Overview
**Project Name:** Intelligent Employee Analytics Platform  
**Purpose and Goals:** 
To provide a modern, centralized hub for managing employee performance, specifically tailored for call centers or customer support teams. The platform goes beyond basic CRUD operations by offering an AI-ready architecture designed to transcribe, evaluate, and provide actionable feedback on employee-customer interactions.
**Key Features:**
* Secure JWT-based Authentication.
* Real-time CRUD operations for Employee Management.
* Global Leaderboard ranking agents by AI-driven performance scores.
* Detailed AI Call Cards showing transcripts, ratings, rationale, and actionable feedback.
* Premium UI/UX featuring glass-morphism, responsive charts, and fluid micro-animations.
**Target Users:** 
Quality Assurance (QA) Teams, Team Leads, and Executive Managers aiming to assess agent call quality efficiently without manual review.

---

## 2. System Architecture
The application employs a decoupled client-server architecture with preparation for a third AI-processing tier.

* **Frontend (React UI):** A Single Page Application (SPA) interacting exclusively via REST API calls. State is managed via Context API.
* **Backend (FastAPI):** A high-performance async Python backend serving JSON responses, validating schemas (Pydantic), and handling business logic.
* **Database (SQLite):** Currently uses a lightweight relational database mapped via SQLAlchemy ORM.
* **AI Model (Future Integration):** Designed to process raw audio asynchronously, returning structured JSON payloads to the database.

**Data Flow Example (AI Evaluation):**
1. *User Action:* Manager clicks on an agent profile in the React Frontend.
2. *HTTP Request:* Frontend fetches the employee's call history.
3. *Backend/AI:* The backend retrieves calls. (In production, a background worker transcribes audio using Whisper, grades the transcript via an LLM, and saves the JSON to the DB).
4. *HTTP Response:* The backend sends the structured payload (Rating, Explanation, Suggestions, Transcript).
5. *UI Update:* The frontend automatically maps the payload into animated collapsible `CallCard` components.

---

## 3. Technologies Used
* **Frontend:** React 18, Vite, Tailwind CSS (for styled design tokens), CSS Modules (for custom glass-morphism variables).
* **Backend:** Python 3.10+, FastAPI (ASGI Framework).
* **Database:** SQLite (production-ready scaling intended for PostgreSQL).
* **Security:** Bcrypt (Password Hashing), JWT (Stateless Authentication).
* **AI/ML Infrastructure (Target):** OpenAI Whisper (Speech-to-Text), GPT-4/LLaMA 3 (Evaluation Prompts).

---

## 4. Dependencies & Libraries
### Frontend Libraries
* **`axios`**: Centralized HTTP client. Chosen for its powerful interceptor configurations to automatically inject Bearer tokens and gracefully intercept `401 Unauthorized` responses to trigger auto-logouts.
* **`framer-motion`**: Animation library. Used to create premium mount/unmount animations, smooth expanding tables, and hover micro-interactions.
* **`lucide-react`**: Standardized iconography system. Provides clean, modern vector icons.
* **`recharts`**: Charting library. Renders responsive bar charts and pie charts for the Global Leaderboard and status distributions.
* **`tailwindcss`**: Utility-first CSS framework for rapid, responsive layout definitions without bloated stylesheets.

### Backend Libraries
* **`fastapi`**: Core web framework. Selected for its async capabilities and automatic OpenAPI (Swagger) documentation generation.
* **`sqlalchemy`**: Object-Relational Mapper (ORM). Abstracts raw SQL into Python objects for safe database queries.
* **`pydantic`**: Type validation. Ensures incoming JSON exactly matches expected models before processing.
* **`passlib[bcrypt]`**: Cryptographic hashing pipeline to securely salt and hash user passwords.
* **`python-jose`**: JWT encoding/decoding engine for securing API routes via the `Depends()` injection.

---

## 5. Installation & Setup

**Prerequisites:** 
* Python 3.9+ 
* Node.js 18+

### Step 1: Backend Setup
```bash
# Navigate to the backend directory
cd "gest emp fastAPI"

# Create and activate a Virtual Environment
python -m venv venv
.\venv\Scripts\activate  # On Windows

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI Server (hosts on http://127.0.0.1:8000)
uvicorn app.main:app --reload
```

### Step 2: Frontend Setup
```bash
# Open a new terminal and navigate to the frontend
cd "front employ/employee-dashboard"

# Install Node modules
npm install

# Start the Vite Development Server (hosts on http://localhost:5173)
npm run dev
```

*Note: The frontend automatically reads the `.env` file (`VITE_API_URL=http://127.0.0.1:8000`) to link itself to your backend.*

---

## 6. API Documentation
*Complete interactive documentation automatically available at `http://127.0.0.1:8000/docs` while the backend is running.*

### Auth Endpoints
* **`POST /auth/login`**: Accepts `{ email, password }` form-data. Returns `{ "access_token": "...", "token_type": "bearer", "user": {} }`.
* **`POST /auth/register`**: Creates a new admin user.
* **`GET /auth/me`**: Returns the current validated user object (Protected).

### Employee Endpoints
*(All routes require a valid `Bearer` token in the `Authorization` header)*
* **`GET /employees/`**: Returns an array of all employees.
* **`POST /employees/`**: 
  * **Request Body:** `{ "name": "str", "email": "str", "department": "str", "position": "str", "status": "active" }`
  * **Response:** Created employee object.
* **`PUT /employees/{id}`**: Updates an existing employee.
* **`DELETE /employees/{id}`**: Removes an employee from the database.

---

## 7. AI Model Integration
The application currently features a "production-ready mock architecture" inside `src/data/mockCallsData.js`. 

**Target AI Pipeline Setup:**
1. **Audio Ingestion:** Telephony software uploads `.mp3`/`.wav` recordings to cloud storage and passes the URL to the backend.
2. **STT (Speech-to-Text):** The backend triggers an API call to a Whisper model, generating a strict dialogue `transcript`.
3. **LLM Evaluation:** The backend feeds the `transcript` into a large language model (like GPT-4) using a strict JSON-enforced prompt schema.
4. **Structured JSON Output:**
   ```json
   {
     "ai_score": 85,
     "rating": 4,
     "ai_explanation": "The agent successfully de-escalated the situation.",
     "ai_suggestions": ["Show more empathy", "Reduce pauses"]
   }
   ```
5. **UI Rendering:** The React frontend maps this identical structure into `<CallCard />` blocks, providing QA with immediate insights without listening to the 10-minute audio.

---

## 8. Features Explanation

### Premium Glass-Morphic UI
The styling architecture heavily leverages CSS Variables (`--surface`, `--glass-bg`) combined with Tailwind. This allows for stunning gradient glows, blurred backdrops (`backdrop-filter: blur(20px)`), and instant dark-mode readiness.

### Seamless Token Management
In `src/services/api.js`, Axios is configured with an Interceptor. If an endpoint returns a `401 Unauthorized` (e.g., token expired), the interceptor fires a custom `window.dispatchEvent("auth:logout")`. The `AuthContext` listens for this, immediately clearing `localStorage` and smoothly redirecting the user to the login page without app crashes.

### Interactive Evaluation UI
Agent evaluations are hidden inside `<CallCard />` components. The summary header displays the agent's AI Score out of 100, their star rating (via a custom `<StarRating />` engine that supports fractional/half stars), and duration. When clicked, Framer Motion seamlessly animates the container open to reveal the full transcript and actionable bullet points.

---

## 9. Project Structure

### Frontend (`front employ/employee-dashboard`)
```text
src/
├── components/       # Reusable UI (Sidebar, Card, CallCard, StarRating, Toast)
├── context/          # Global State Management (AuthContext, EmployeeContext)
├── pages/            # View Controllers (Dashboard, Analytics, Employees Page)
├── services/         # API Layer (api.js with Axios interceptors)
├── data/             # Mock architecture schemas (mockCallsData.js)
├── index.css         # Global design tokens and tailwind imports
└── App.jsx           # Application router and Main Wrapper
```

### Backend (`gest emp fastAPI`)
```text
app/
├── core/             # Configuration & Settings (config.py, security.py)
├── models/           # SQLAlchemy Database Entities
├── routes/           # FastAPI API routers (auth, employees)
├── schemas/          # Pydantic validation schemas
├── database.py       # DB Connection Engine
└── main.py           # Application entrypoint & CORS config
```

---

## 10. Challenges & Solutions

* **Challenge:** Syncing complex AI evaluation schemas with standard UI patterns without bloat.
  * *Solution:* Architected `CallCard.jsx` to rely exclusively on a strictly typed JSON contract. By mocking `ai_explanation` and `ai_suggestions` as literal keys in the frontend, the transition from mock-data to real backend data will require zero UI rework.
* **Challenge:** Windows Virtual Environment pathing collisions. Moving folders corrupted the `venv` scripts.
  * *Solution:* Educated end-users to utilize `python -m uvicorn ...` to bypass hardcoded dependency paths or standardizing a clear teardown/rebuild procedure via PowerShell.
* **Challenge:** React Context propdrilling vs Performance.
  * *Solution:* Separated `AuthContext` and `EmployeeContext`. `EmployeeContext` uses `useMemo` for heavy chart aggregations (like compiling the Global Leaderboard), ensuring the app remains highly responsive.

---

## 11. Future Improvements

* **API Endpoints for Call Analytics:** Expand the FastAPI backend with `models/call.py` to establish a 1-to-Many relational database structure between Employees and their assigned Calls.
* **Background Tasks:** Integrate `Celery` or FastAPI `BackgroundTasks` to evaluate 30-minute audio files asynchronously without timeout errors.
* **Containerization:** Create `Dockerfile` and `docker-compose.yml` to instantly boot the React Frontend, Python Backend, and PostgreSQL database simultaneously.
* **Real AI:** Replace `mockCallsData.js` with live `fetch` commands polling the future AI Call Analysis endpoint.

---

## 12. Conclusion
The Intelligent Employee Analytics Platform successfully bridges standard operational CRUD management with futuristic AI-driven quality assurance. By decoupling the presentation logic from the data retrieval mechanism, establishing rigid JSON schemas for evaluations, and adhering to strict React and FastAPI best practices, the foundation is completely primed for enterprise scaling and live Machine Learning integration.
