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
IncidentPulse/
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

* **Node.js** v20+ and **npm**
* **MongoDB** (local `mongod` instance or MongoDB Atlas connection string).
> Note: In `development` mode, if `MONGODB_URI` (`mongodb://127.0.0.1:27017/incidentpulse`) is not reachable, `server/src/server.js` automatically starts a persistent local embedded MongoDB instance via `mongodb-memory-server` storing data in `server/.mongo-data/` so the app runs out-of-the-box.



### 1. Clone and Install Dependencies

```bash
git clone [https://github.com/pawninichal/IncidentPulse.git](https://github.com/pawninichal/IncidentPulse.git)
cd IncidentPulse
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

* **Frontend**: http://localhost:5173
* **Backend API**: http://localhost:5001/api/health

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

<img width="1470" height="956" alt="dashboard" src="https://github.com/user-attachments/assets/8bd2e46c-5835-4582-b775-9eb4058b7b50" />

<img width="1470" height="956" alt="incident-detail" src="https://github.com/user-attachments/assets/059042d7-8b56-4d10-bf82-eecab4c854bb" />

<img width="1470" height="956" alt="runbook-library" src="https://github.com/user-attachments/assets/d9d3e0b8-ee39-45af-abc8-dbfb1a9c2b55" />

---

## AI Development Experience (Code0 VS Code Extension)

Used **Code0** (`frigga.code0`) inside VS Code on the `IncidentPulse` workspace for read-only audits of schema/index behavior, validation and error middleware, React modal/filter state synchronization, and integration test coverage. Every finding was independently verified against the codebase, integration tests, and browser flows prior to submission.

### Documented Code0 Activities

1. **Task 1 — Schema, Virtuals & Index Review (`server/src/models/Incident.js`)**
    * **How Code0 helped:** Audited `incidentKey` generation (`INC-<timestamp4><random4>` in `pre('validate')`), the `resolutionMinutes` virtual, compound/text indexes, and `resolvedAt` edge cases.
    * **Independently verified:** Confirmed `incidentKey` has `unique: true`, `resolutionMinutes` returns `null` without `resolvedAt`/`createdAt` and clamps sub-minute resolutions to `1`, and flagged follow-up hardening items (auto-setting/clearing `resolvedAt` on status transitions, validating `resolvedAt >= createdAt`, and adding a partial index on `resolvedAt` for `resolved` incidents).
    * **Outcome:** Documented the schema behavior and edge cases as known limitations/follow-ups without making unverified edits before submission.


2. **Task 2 — Validation & Error Middleware Audit (`server/src/validators/`, `server/src/middleware/validateObjectId.js`, `server/src/middleware/errorHandler.js`)**
    * **How Code0 helped:** Traced invalid payloads (`400` via `AppError`), malformed ObjectIds (`400` via `validateObjectId.js` / Mongoose `CastError`), and missing-record handling (`errorHandler.js` only maps unmatched routes to `404` via `notFoundHandler`).
    * **Independently verified:** Confirmed `npm test` exercises validation, malformed ID, and missing-record cases, and noted that controllers must explicitly throw `AppError(..., 404)` when queries return `null` so missing documents do not degrade to `400`/`500`.
    * **Outcome:** Verified `400` error handling and logged explicit controller-level `404` checks as a follow-up hardening item.


3. **Task 3 — React State, Filtering & Modal Sync Audit (`client/src/App.jsx`, `client/src/components/IncidentDetailModal.jsx`)**
    * **How Code0 helped:** Audited `loadData`, `handleUpdateIncident`, `handleAddTimeline`, and `handleDeleteRunbook` against backend runbook cleanup and modal state synchronization.
    * **Independently verified:** Confirmed timeline appends stay in sync via the server response, while identifying two follow-up state bugs to harden later: `selectedIncident.runbook` can stay populated in an open modal after deleting a linked runbook, and `loadData` lacks a refetch loading flag / request-ordering guard during rapid filter changes (plus resolving an incident out of an active filter leaves the modal open).
    * **Outcome:** Verified core UI flows manually and documented the state-sync/race fixes as post-submission follow-ups without unverified edits.


4. **Task 4 — Integration Test Coverage & Harness Audit (`server/tests/setup.js`, `incidents.test.js`, `runbooks.test.js`, `stats.test.js`)**
    * **How Code0 helped:** Audited test-database lifecycle assumptions (`setupTestDB`, `clearTestDB`, `teardownTestDB`) and flagged untested failure paths such as `MongoMemoryServer` startup errors, duplicate-key/write-concern errors, and forced `500` responses in `errorHandler`.
    * **Independently verified:** Confirmed the existing integration suites cover happy paths, validation errors, runbook linking, and seed idempotency under `mongodb-memory-server`, while treating fault-injection tests as future CI hardening.
    * **Outcome:** Validated test-suite readiness without modifying test infrastructure right before submission.



---

## Known Limitations

* **Authentication & RBAC**: Currently designed as a single-team workspace without JWT login or role-based permissions; reporter/assignee names are entered directly.
* **Real-Time Multi-User Sync**: Updates refresh on user action rather than via WebSockets/Server-Sent Events across multiple concurrent browser tabs.
* **Frontend Unit Tests**: Backend API & database workflows are covered by automated integration tests (`npm test`), while frontend UI flows were verified via Vite production build and manual end-to-end testing rather than a separate Jest/Playwright browser suite.
* **Local macOS Homebrew MongoDB**: On machines with outdated Xcode Command Line Tools where `brew install mongodb-community` is blocked, development falls back to `mongodb-memory-server` with disk persistence under `server/.mongo-data/`.
