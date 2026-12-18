# IncidentPulse — Cloud Incident & Runbook Tracker

**IncidentPulse** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for Cloud & DevOps engineering teams to track production/staging incidents, link standardized mitigation runbooks, record investigation timelines, and monitor operational reliability metrics such as active critical incidents and Mean Time to Resolution (MTTR).

---

## Problem Statement

During production outages or service degradations, engineering teams often lose critical time switching between alert notifications, scattered markdown runbooks, and chat threads. **IncidentPulse** centralizes:
1. **Incident Lifecycle Triage** (`open` → `investigating` → `monitoring` → `resolved`)
2. **Actionable Operational Runbooks** with step-by-step CLI commands linked directly to incidents
3. **Structured Investigation Timelines & Postmortems** (root cause analysis + prevention action items)
4. **Live Reliability Metrics** (Active Incidents, Critical Active, Resolved Count, Average MTTR, Runbooks)

---

## Features & Functionality

### Incident Management
- **Report Incident**: Create incidents with title, affected service, environment (`production`, `staging`, `development`), severity (`critical`, `high`, `medium`, `low`), reporter, assignee, summary, and optional linked runbook.
- **Auto-Generated Incident Keys**: Unique keys (e.g., `INC-...`) generated automatically via Mongoose schema hooks.
- **Search, Filter & Sort**: Filter by status, severity, environment, or keyword search across incident keys, titles, services, summaries, and assignees; sort by newest, highest severity, or oldest.
- **Triage & Workflow Updates**: Transition incident status, update severity/assignee, attach or swap runbooks, and automatically calculate `resolvedAt` and resolution duration (`resolutionMinutes` virtual).
- **Investigation Timeline**: Automatic audit entries on creation, status changes, and severity updates, plus manual timeline entries (`note`, `action`, `mitigation`).
- **Postmortem Capture**: Document root cause analysis and prevention follow-up items.

### Runbook Library
- **Full CRUD for Runbooks**: Create, edit, search, filter by category (`application`, `database`, `infrastructure`, `networking`, `security`), and delete operational playbooks with ordered mitigation steps and CLI commands.
- **One-Click Incident Creation**: Launch a new incident pre-filled with a runbook's target service and severity.
- **Referential Cleanup**: Deleting a runbook automatically clears references on linked incidents without leaving dangling IDs.

### Validation, Error Handling & Resilience
- Dedicated request validators and Mongoose schema validations with structured `400` field-level error responses.
- `ObjectId` route parameter validation (`400` on malformed IDs, `404` on missing resources).
- Centralized Express error middleware (`AppError`, `notFoundHandler`, `errorHandler`).
- Demo data seeding via CLI (`npm run seed`) or idempotent `POST /api/seed` endpoint.

---

## Technologies Used

- **Database**: MongoDB + Mongoose ODM (`server/src/models/`)
- **Backend**: Node.js, Express.js, Helmet, CORS, Morgan, dotenv
- **Frontend**: React 19, Vite, Lucide React icons, custom responsive CSS
- **Testing**: Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`

---

## Documentation

- [Project Description](docs/PROJECT_DESCRIPTION.md) — Problem statement, solution overview, data model summary, and MERN layer responsibilities.
- [Application & User Workflows](docs/WORKFLOW.md) — Step-by-step user flows, incident lifecycle state diagram, and backend request pipeline.
- [CI Workflow](.github/workflows/ci.yml) — Automated GitHub Actions workflow running `npm test` and `npm run build`.

---

## Application Architecture

```text
Pawni_Nichal/
├── .github/workflows/ci.yml      # GitHub Actions CI (backend tests + frontend build)
├── docs/
│   ├── PROJECT_DESCRIPTION.md    # Detailed project overview & layer responsibilities
│   └── WORKFLOW.md               # User workflows, state machine & API request flow
├── package.json                  # Root orchestration scripts (dev, test, seed, build)
├── README.md
├── server/
│   ├── .env.example              # Backend environment template
│   ├── src/
│   │   ├── app.js                # Express app factory (security, CORS, JSON, routes, error middleware)
│   │   ├── server.js             # DB connection (with optional local dev fallback) & HTTP server
│   │   ├── config/
│   │   │   ├── db.js             # Mongoose connection helpers
│   │   │   └── env.js            # Environment variable configuration
│   │   ├── models/
│   │   │   ├── Incident.js       # Incident schema, timeline subdocuments, virtuals, indexes
│   │   │   └── Runbook.js        # Runbook schema, ordered step subdocuments, indexes
│   │   ├── validators/
│   │   │   ├── incidentValidator.js
│   │   │   └── runbookValidator.js
│   │   ├── controllers/
│   │   │   ├── incidentController.js
│   │   │   ├── runbookController.js
│   │   │   └── statsController.js
│   │   ├── routes/
│   │   │   ├── index.js
│   │   │   ├── incidentRoutes.js
│   │   │   ├── runbookRoutes.js
│   │   │   └── statsRoutes.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validateObjectId.js
│   │   ├── seed/
│   │   │   ├── seedData.js       # Sample Cloud/DevOps incidents and runbooks
│   │   │   └── runSeed.js        # CLI seed runner
│   │   └── utils/
│   │       ├── asyncHandler.js
│   │       └── normalize.js
│   └── tests/
│       ├── setup.js              # In-memory MongoDB lifecycle for isolated integration tests
│       ├── incidents.test.js
│       ├── runbooks.test.js
│       └── stats.test.js
└── client/
    ├── index.html
    ├── vite.config.js            # Proxies /api to http://localhost:5001
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── api/client.js         # Unified fetch wrapper with structured error handling
        ├── styles/index.css
        └── components/
            ├── Navbar.jsx
            ├── MetricsBar.jsx
            ├── IncidentFilters.jsx
            ├── IncidentList.jsx
            ├── IncidentModal.jsx
            ├── IncidentDetailModal.jsx
            ├── RunbookLibrary.jsx
            ├── RunbookModal.jsx
            └── StatusBadge.jsx
```

### API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/stats` | Operational metrics (active, critical, resolved, MTTR, runbook count) |
| `POST` | `/api/seed` | Idempotent demo data seed (only runs when collections are empty) |
| `GET` | `/api/incidents` | List incidents with `status`, `severity`, `environment`, `q`, `sort` filters |
| `POST` | `/api/incidents` | Create a new incident |
| `GET` | `/api/incidents/:id` | Get incident detail with populated runbook |
| `PATCH` | `/api/incidents/:id` | Update status, severity, assignee, runbook, or postmortem fields |
| `POST` | `/api/incidents/:id/timeline` | Append timeline entry (`note`, `action`, `mitigation`) |
| `DELETE` | `/api/incidents/:id` | Delete an incident |
| `GET` | `/api/runbooks` | List runbooks with `category`, `service`, `q` filters |
| `POST` | `/api/runbooks` | Create a new runbook |
| `GET` | `/api/runbooks/:id` | Get runbook by ID |
| `PATCH` | `/api/runbooks/:id` | Update a runbook |
| `DELETE` | `/api/runbooks/:id` | Delete runbook and clear references on incidents |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** (local `mongod` instance or MongoDB Atlas connection string).
  > Note: In `development` mode, if `MONGODB_URI` (`mongodb://127.0.0.1:27017/incidentpulse`) is not reachable, `server/src/server.js` automatically starts a persistent local embedded MongoDB instance via `mongodb-memory-server` storing data in `server/.mongo-data/` so the app runs out-of-the-box.

### 1. Clone and Install Dependencies
```bash
git clone <your-public-github-repo-url>
cd <repo-folder>
npm install
npm run install:all
```

### 2. Configure Environment Variables
```bash
cp server/.env.example server/.env
```
Update `server/.env` if using a custom local MongoDB port or MongoDB Atlas URI:
```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/incidentpulse
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 3. Seed Sample Data (Optional)
If using an external/local `mongod` service:
```bash
npm run seed
```
*(Or click **"Load Demo Incidents & Runbooks"** inside the UI when the database is empty.)*

---

## Running the Application

### Development Mode (API + React Frontend concurrently)
```bash
npm run dev
```
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5001/api/health

### Running Tests
```bash
npm test
```
Runs the backend integration test suite (`server/tests/*.test.js`) against an isolated in-memory MongoDB instance to verify incident CRUD, runbook linking, timeline logging, validation errors, and stats aggregation.

### Production Frontend Build Check
```bash
npm run build
```

---

## Screenshots / Demonstration

> **Action before submission:** Add screenshots or a short screen recording (GIF/Loom link) of:
> 1. Incident Dashboard & Metrics Bar
> 2. Incident Detail Drawer with Linked Runbook & Timeline
> 3. Runbook Library & Creation Modal

---

## AI Development Experience (Code0 VS Code Extension)

> **Action before submission:** Open this workspace in VS Code with the **Code0 VS Code Extension** (`frigga.code0`) and complete/verify 3–5 specific tasks below with your actual Code0 session notes before pushing to GitHub.

### Documented Code0 Activities (Template — Replace with Your Verified Notes)

1. **Task 1 — API & Schema Design Review (`server/src/models/Incident.js`)**
   - **How Code0 helped**: *[Describe prompt/assistance used in Code0 to review schema fields, indexes, or virtuals]*
   - **Independently verified**: Checked `resolutionMinutes` virtual calculation, `incidentKey` pre-validate hook uniqueness, and MongoDB compound index fields.
   - **Outcome**: *[Final outcome]*

2. **Task 2 — Validation & Error Handling (`server/src/validators/` & `server/src/middleware/errorHandler.js`)**
   - **How Code0 helped**: *[Describe how Code0 assisted with validation rules or error middleware]*
   - **Independently verified**: Tested invalid payloads (`400`), malformed ObjectIds (`400`), and missing records (`404`) via `npm test`.
   - **Outcome**: *[Final outcome]*

3. **Task 3 — React Component State & Filtering (`client/src/App.jsx`, `IncidentDetailModal.jsx`)**
   - **How Code0 helped**: *[Describe Code0 assistance on modal state sync, filter state, or UI refactoring]*
   - **Independently verified**: Tested creating, filtering, updating status to `resolved`, posting timeline notes, and deleting records in the browser.
   - **Outcome**: *[Final outcome]*

4. **Task 4 — Integration Test Coverage (`server/tests/`)**
   - **How Code0 helped**: *[Describe Code0 assistance writing or debugging test assertions]*
   - **Independently verified**: Ran `npm test` and verified all assertions pass against `mongodb-memory-server`.
   - **Outcome**: *[Final outcome]*

---

## Known Limitations

- **Authentication & RBAC**: Currently designed as a single-team workspace without JWT login or role-based permissions; reporter/assignee names are entered directly.
- **Real-Time Multi-User Sync**: Updates refresh on user action rather than via WebSockets/Server-Sent Events across multiple concurrent browser tabs.
- **Frontend Unit Tests**: Backend API & database workflows are covered by automated integration tests (`npm test`), while frontend UI flows were verified via Vite production build and manual end-to-end testing rather than a separate Jest/Playwright browser suite.
- **Local macOS Homebrew MongoDB**: On machines with outdated Xcode Command Line Tools where `brew install mongodb-community` is blocked, development falls back to `mongodb-memory-server` with disk persistence under `server/.mongo-data/`.

