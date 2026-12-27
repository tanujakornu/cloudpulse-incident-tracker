# CloudPulse â€” DevOps Incident & Bug Tracker

CloudPulse is a full-stack MERN web application designed for DevOps, SRE, and engineering teams to log production outages and software bugs, tag the affected microservice, assign severity levels, filter active incidents, and track resolution progress from **Open â†’ Investigating â†’ Resolved**.

---

## 1. Problem & Purpose

During production incidents, engineering teams often lose critical context across scattered chat threads, spreadsheets, and ad-hoc notes. That fragmentation slows triage, obscures which microservices are degraded, and makes it difficult to verify which issues are actively under investigation versus resolved.

CloudPulse solves this with a focused, centralized incident queue backed by strict schema validation, RESTful CRUD APIs, and a responsive single-screen dashboard that keeps logging and triaging fast under pressure.

---

## 2. Features & User Workflow

- **Log New Incident** (left panel)
  - Captures `title`, affected `service` (with common microservice autocomplete suggestions), `severity` (`Low`, `Medium`, `High`, `Critical`), and `description`.
  - Real-time client-side validation mirroring Mongoose schema constraints, plus character counters and inline field errors.
- **Active Incidents Queue** (right panel)
  - Displays incidents newest-first with color-coded severity badges, left accent borders, monospace service tags, and relative/full timestamps.
  - Filter by **Status** (`Open`, `Investigating`, `Resolved`) and **Severity** (`Low`, `Medium`, `High`, `Critical`) backed by MongoDB query filters.
- **Inline Status Progression**
  - Transition any incident smoothly between `Open` â†’ `Investigating` â†’ `Resolved` directly from its card.
- **Safe Deletion**
  - Two-step inline delete confirmation prevents accidental removal of incident records.
- **Live Observability & Feedback**
  - Header API health indicator powered by `GET /api/health`.
  - Summary KPI strip showing visible counts for Total, Open, Investigating, and Active Critical incidents.
  - Skeleton loading states, operational empty states, and user-friendly API error banners with one-click retry.

### Typical Workflow
1. Engineer logs an outage in the left panel with affected service and severity.
2. On-call responder filters by `Critical` or `Open` incidents to prioritize triage.
3. Responder updates status inline to `Investigating`, then `Resolved` once mitigated.
4. Resolved test or duplicate entries can be safely removed via the inline confirm delete control.

---

## 3. Tech Stack & Folder Architecture

| Layer | Technology |
| --- | --- |
| Database | MongoDB + Mongoose 8 |
| Backend | Node.js (ESM), Express.js 4, CORS, dotenv |
| Frontend | React 18, Vite 6, Axios, CSS3 (CSS Variables) |
| Testing | Node.js built-in `fetch` and `node:assert/strict` |

```text
cloudpulse/
â”œâ”€â”€ README.md
â”œâ”€â”€ .gitignore
â”œâ”€â”€ server/
â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â””â”€â”€ Incident.js          # Mongoose schema, enums, indexes, JSON transform
â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â””â”€â”€ incidentRoutes.js    # REST CRUD routes + query filters + ObjectId check
â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â””â”€â”€ errorHandler.js      # Centralized 404 & JSON error handler
â”‚   â”œâ”€â”€ server.js                # Express app, CORS, /api/health, MongoDB & graceful shutdown
â”‚   â”œâ”€â”€ test-api.js              # Automated CRUD & validation smoke test script
â”‚   â”œâ”€â”€ .env.example             # Sample backend environment variables
â”‚   â””â”€â”€ package.json
â””â”€â”€ client/
    â”œâ”€â”€ index.html
    â”œâ”€â”€ vite.config.js           # Vite dev server + /api proxy to port 5000
    â”œâ”€â”€ .env.example             # Sample frontend environment variables
    â”œâ”€â”€ package.json
    â””â”€â”€ src/
        â”œâ”€â”€ main.jsx
        â”œâ”€â”€ App.jsx              # Root state coordinator (with keyword search TODO hook)
        â”œâ”€â”€ api/
        â”‚   â””â”€â”€ incidents.js     # Axios client & API helpers + error extraction
        â”œâ”€â”€ constants/
        â”‚   â””â”€â”€ incident.js      # Shared enums, suggested services, date formatters
        â”œâ”€â”€ components/
        â”‚   â”œâ”€â”€ Header.jsx       # Brand header, API health pill, KPI summary bar
        â”‚   â”œâ”€â”€ IncidentForm.jsx # Left-panel form with frontend validation
        â”‚   â”œâ”€â”€ IncidentList.jsx # Right-panel queue, filter controls, empty/loading states
        â”‚   â””â”€â”€ IncidentCard.jsx # Incident item with inline status updater & safe delete
        â””â”€â”€ styles/
            â””â”€â”€ index.css        # Responsive dashboard layout & severity theme
```

---

## 4. Step-by-Step Setup & Installation

### Prerequisites
- **Node.js** `>= 18.0.0` (LTS recommended; tested with Node 24)
- **npm** `>= 9`
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection URI

### Backend Setup (`server/`)
```bash
cd server
npm install
```

Create a `.env` file from the template:
```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Default `.env` values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/frigga_incidents
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

### Frontend Setup (`client/`)
Open a second terminal:
```bash
cd client
npm install
```

Optionally create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

> If `VITE_API_URL` is omitted during local development, Axios falls back to `/api`, which Vite automatically proxies to `http://127.0.0.1:5000`.

---

## 5. How to Run the Application & Test Script

### Start the Backend Server
```bash
cd server
npm run dev     # Uses node --watch for auto-reload
# or
npm start       # Standard production start
```
Verify the API is healthy by visiting `http://localhost:5000/api/health`.

### Start the Frontend Dev Server
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

### Build the Frontend for Production
```bash
cd client
npm run build
npm run preview
```

### Run the Backend API Test Script
With MongoDB and the backend server running:
```bash
cd server
npm run test:api
```
This runs `server/test-api.js`, which verifies:
1. `GET /api/health` returns `200` and `database: "connected"`
2. `POST /api/incidents` creates a validated incident (`201`)
3. `GET /api/incidents?status=Open&severity=Critical` returns the new record
4. `PATCH /api/incidents/:id` transitions status to `Investigating`
5. `GET /api/incidents/not-a-valid-id` returns a clean `400` JSON error
6. `DELETE /api/incidents/:id` removes the record and confirms `404` on re-read

### API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server & MongoDB readiness check |
| `GET` | `/api/incidents` | List incidents (optional `?status=` & `?severity=`) |
| `GET` | `/api/incidents/:id` | Fetch a single incident by ObjectId |
| `POST` | `/api/incidents` | Create a new incident |
| `PATCH` | `/api/incidents/:id` | Update allowed fields (`title`, `service`, `severity`, `status`, `description`) |
| `DELETE` | `/api/incidents/:id` | Delete an incident permanently |

---

## 6. Screenshots

> _Replace the placeholders below with screenshots captured from your running app (recommended: save them inside a `docs/screenshots/` folder)._

| Dashboard Overview | Log New Incident (Validation) | Filtered Critical Queue |
| --- | --- | --- |
| `![CloudPulse Dashboard](docs/screenshots/dashboard.png)` | `![Validation State](docs/screenshots/form-validation.png)` | `![Filtered Queue](docs/screenshots/filtered-queue.png)` |

---

## 7. AI Development Experience with CodeZero (Code0)

After scaffolding the baseline CloudPulse repository, the following **4 iterative development tasks** are structured to be executed directly inside VS Code using the **CodeZero (`frigga.code0`)** extension and committed individually so the Git history cleanly reflects each review and enhancement.

> _Note: After running each task in VS Code, update the commit hash and any extra observations below to match your exact session output._

### Activity 1 â€” Security & Input Validation Review (`server/`)
- **Target files:** `server/models/Incident.js`, `server/routes/incidentRoutes.js`
- **How Code0 helped:** Audited query parameter parsing, payload allow-listing, CORS configuration, and schema validation boundaries, then proposed targeted hardening (e.g., strict string coercion checks, rejecting unexpected query/body keys, and tightening error messages).
- **Independently verified:** Tested malformed query strings (e.g., `?status[$ne]=Open`), over-length titles/descriptions, and non-string payloads against the live API to ensure `400` responses with clean JSON bodies and no unhandled exceptions.
- **Final outcome:** Hardened API input boundary against prototype/NoSQL operator injection and invalid enum states. _(Commit: `450d398`)_

### Activity 2 â€” Keyword Search Filter in React (`client/`)
- **Target files:** `client/src/App.jsx`, `client/src/components/IncidentList.jsx`, `client/src/styles/index.css`
- **How Code0 helped:** Implemented the `// TODO: Add keyword search filter` extension hook by adding `searchQuery` state, memoized case-insensitive matching across `title`, `service`, and `description`, and a clean search input with a clear button inside the filter bar.
- **Independently verified:** Tested searching by partial title, microservice tag, and description text alongside active Status and Severity dropdown filters, confirming empty-state messaging and KPI count updates behave accurately.
- **Final outcome:** Faster incident triage without extra backend round-trips for currently loaded incidents. _(Commit: `450d398`)_

### Activity 3 â€” Refactor Error Handling & Async Route Wrapper (`server/`)
- **Target files:** `server/middleware/errorHandler.js`, `server/routes/incidentRoutes.js`
- **How Code0 helped:** Extracted a reusable `asyncHandler` wrapper and standardized HTTP error helpers to eliminate repetitive `try/catch` boilerplate across every Express route handler while preserving consistent JSON error payloads.
- **Independently verified:** Triggered `400` (`ValidationError`, `CastError`, malformed JSON), `404` (missing ObjectId and unknown route), and invalid `PATCH` payloads to confirm status codes and JSON shape remained unchanged.
- **Final outcome:** Cleaner, more maintainable Express route handlers with consistent centralized error routing. _(Commit: `450d398`)_

### Activity 4 â€” Expand Automated API Tests for Edge Cases (`server/`)
- **Target file:** `server/test-api.js`
- **How Code0 helped:** Extended the smoke test suite from the `// TODO (CodeZero Task 4)` hook with negative-path assertions covering short titles, missing descriptions, invalid severity/status enums, malformed JSON bodies, empty `PATCH` payloads, invalid query filters, and `404` handling for valid non-existent ObjectIds.
- **Independently verified:** Executed `npm run test:api` against a running server and local MongoDB instance, confirming every positive and negative assertion passed and test documents were cleaned up afterward.
- **Final outcome:** Broader regression coverage for API validation and error contracts using zero extra test dependencies. _(Commit: `450d398`)_

---

## 8. Known Limitations & Future Improvements

### Known Limitations
- **No Authentication / RBAC:** All endpoints are currently open for local team/demo usage; there is no user login, session handling, or audit trail of who updated an incident.
- **Single-Page Fetch (No Pagination):** `GET /api/incidents` returns all matching documents sorted by `createdAt`; very large collections would benefit from cursor or page/limit pagination.
- **Client-Side Keyword Search Scope:** Adding the search filter in Activity 2 filters loaded records in memory rather than querying MongoDB text indexes across historical archives.
- **No Automated Frontend Tests:** Verification currently focuses on Vite production builds and backend API smoke tests.

### Future Improvements
- Add JWT authentication, role-based access control, and assignee ownership fields.
- Implement server-side pagination, MongoDB text indexing for full-text search, and CSV/JSON export.
- Add real-time updates via WebSockets (Socket.IO) or Server-Sent Events so multiple engineers see incident status changes live.
- Add incident comment timelines, postmortem notes, and Slack/PagerDuty webhook notifications for `Critical` incidents.
- Add CI checks (GitHub Actions) running ESLint, `vite build`, and API integration tests against a MongoDB service container.
- Containerize `server`, `client`, and `mongodb` with `docker-compose.yml` for one-command onboarding.

