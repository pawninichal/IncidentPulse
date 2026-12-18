# Application & User Workflows — IncidentPulse

This document explains both the **end-to-end user workflows** in the UI and the **technical request/data flow** across the MERN stack.

---

## 1. Core User Workflows

### Workflow A — Report a New Incident
1. User clicks **+ Report Incident** in the top navigation bar (`Navbar.jsx`).
2. `IncidentModal.jsx` collects `title`, `service`, `environment`, `severity`, `reporter`, `assignee`, `summary`, and optional `runbook`.
3. Frontend calls `POST /api/incidents` via `client/src/api/client.js`.
4. Backend validator (`validateCreateIncident`) validates field lengths and enum values (`400` on invalid input).
5. Controller (`incidentController.js`) verifies any linked `runbook` exists (`404` if missing), creates the document with initial status `open`, and appends an initial `status_change` timeline entry.
6. Frontend refreshes the metrics bar and incident list.

### Workflow B — Triage, Runbook Execution & Resolution
1. User clicks an incident row in `IncidentList.jsx`.
2. Frontend calls `GET /api/incidents/:id` (with `validateObjectId` checking ID format) and opens `IncidentDetailModal.jsx` with the populated runbook steps and timeline.
3. Engineer reviews the **Attached Runbook** steps and CLI commands, executes mitigation, and posts updates (`note`, `action`, `mitigation`) via `POST /api/incidents/:id/timeline`.
4. Engineer updates `status` (`open` → `investigating` → `monitoring` → `resolved`), `severity`, `assignee`, `rootCause`, and `preventionNotes`, then clicks **Save Triage Updates** (`PATCH /api/incidents/:id`).
5. Backend automatically records `status_change` / `action` timeline entries, sets `resolvedAt` when moving to `resolved` (or clears it if reopened), and recalculates MTTR in `GET /api/stats`.

### Workflow C — Manage Operational Runbooks
1. User switches to the **Runbooks** tab in `Navbar.jsx`.
2. `RunbookLibrary.jsx` filters runbooks by keyword or category (`application`, `database`, `infrastructure`, `networking`, `security`).
3. User creates or edits a runbook (`RunbookModal.jsx`) with dynamic ordered steps (`POST /api/runbooks` or `PATCH /api/runbooks/:id`).
4. Clicking **Open Incident** on a runbook card opens `IncidentModal.jsx` pre-filled with that runbook's `service`, `severityTarget`, and `runbook` reference.
5. Deleting a runbook (`DELETE /api/runbooks/:id`) also runs `Incident.updateMany({ runbook: id }, { $set: { runbook: null } })` to prevent dangling references.

### Workflow D — Search, Filter & Reliability Metrics
1. `IncidentFilters.jsx` updates filter state (`q`, `status`, `severity`, `environment`, `sort`).
2. `App.jsx` fetches `GET /api/incidents?...` and `GET /api/stats` concurrently.
3. `MetricsBar.jsx` displays live counts for Active Incidents, Critical Active, Resolved, Average MTTR, and Runbooks.

---

## 2. Incident Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> open: Incident reported
    open --> investigating: Engineer begins triage
    investigating --> monitoring: Mitigation deployed
    monitoring --> resolved: Service healthy (sets resolvedAt)
    investigating --> resolved: Direct fix verified (sets resolvedAt)
    resolved --> investigating: Regression / reopened (clears resolvedAt)
```

---

## 3. MERN Request & Error-Handling Pipeline

```mermaid
flowchart LR
    UI["React UI (Vite :5173)"] -->|"/api/* proxy"| EXP["Express App (app.js)"]
    EXP -->|"helmet, cors, json"| RT["Express Router (routes/)"]
    RT -->|"validateObjectId"| VAL["Request Validators (validators/)"]
    VAL -->|"400 AppError on invalid input"| ERR["Central Error Handler (errorHandler.js)"]
    VAL -->|"Valid payload"| CTRL["Controllers (controllers/)"]
    CTRL -->|"Mongoose ODM"| DB[("MongoDB")]
    DB --> CTRL
    CTRL -->|"JSON response"| UI
```

---

## 4. Development & Verification Workflow

1. **Install dependencies**: `npm install && npm run install:all`
2. **Start full-stack dev environment**: `npm run dev` (runs Express API on `:5001` + Vite React on `:5173`)
3. **Seed sample Cloud/DevOps data**: `npm run seed` or click **Load Demo Incidents & Runbooks** in the UI
4. **Run automated integration tests**: `npm test` (runs 5 integration tests across 3 suites using `mongodb-memory-server`)
5. **Verify frontend production bundle**: `npm run build`

