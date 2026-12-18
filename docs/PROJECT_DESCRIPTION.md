# Project Description — IncidentPulse

## Overview
**IncidentPulse** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built to help Cloud, SRE, and DevOps teams manage service incidents and standardized mitigation playbooks from a single interface.

---

## Problem Statement
During production or staging outages, engineers frequently waste valuable triage time jumping between alert feeds, scattered documentation, and ad-hoc chat messages. Without a structured system:
- Active critical incidents are hard to prioritize across environments (`production`, `staging`, `development`).
- Mitigation commands are buried in separate wikis rather than attached directly to the active incident.
- Status transitions, investigation notes, and postmortem root-cause findings are lost instead of captured in an auditable timeline.
- Teams lack immediate visibility into reliability metrics such as active incident count and Mean Time to Resolution (MTTR).

---

## Solution
IncidentPulse unifies **incident tracking**, **operational runbooks**, **timeline auditing**, and **reliability metrics** in one cohesive MERN application:

1. **Incident Lifecycle Management**:
   - Engineers report incidents with service name, environment, severity (`critical`, `high`, `medium`, `low`), reporter, assignee, summary, and an optional linked runbook.
   - Each incident automatically receives a unique human-readable key (`INC-...`) and transitions through `open` → `investigating` → `monitoring` → `resolved`.
   - Resolving an incident records `resolvedAt` and computes `resolutionMinutes`; reopening clears `resolvedAt`.
2. **Linked Operational Runbooks**:
   - Teams maintain reusable runbooks categorized by domain (`application`, `database`, `infrastructure`, `networking`, `security`).
   - Each runbook contains ordered mitigation steps, ready-to-copy CLI commands, and verification notes.
   - Runbooks can be attached to incidents or used to open a pre-filled incident in one click.
3. **Audit Timeline & Postmortems**:
   - System events (creation, status transitions, severity changes) and manual engineer updates (`note`, `action`, `mitigation`) form a chronological incident timeline.
   - Postmortem fields capture **Root Cause Analysis** and **Prevention Action Items**.
4. **Live Operational Metrics**:
   - MongoDB queries and aggregation pipelines compute active incidents, active critical incidents, resolved count, average MTTR (in minutes), and total runbooks.

---

## Data Model Summary

### `Incident` (`server/src/models/Incident.js`)
- `incidentKey` (String, unique, auto-generated `INC-...`)
- `title`, `summary`, `service`
- `environment` (`production` | `staging` | `development`)
- `severity` (`critical` | `high` | `medium` | `low`)
- `status` (`open` | `investigating` | `monitoring` | `resolved`)
- `reporter`, `assignee`
- `runbook` (`ObjectId` reference to `Runbook`, nullable)
- `rootCause`, `preventionNotes`, `resolvedAt`
- `timeline` (embedded array of `{ type, author, message, createdAt }`)
- Virtual field: `resolutionMinutes`

### `Runbook` (`server/src/models/Runbook.js`)
- `title`, `service`, `owner`, `summary`
- `category` (`infrastructure` | `database` | `networking` | `application` | `security`)
- `severityTarget` (`critical` | `high` | `medium` | `low`)
- `estimatedMinutes` (Number)
- `steps` (ordered array of `{ order, title, command, notes }`)

---

## Layer Responsibilities (MERN Stack)

| Layer | Technology | Responsibility |
| --- | --- | --- |
| **Database** | MongoDB + Mongoose | Stores `incidents` and `runbooks`, enforces schema rules, maintains indexes, runs aggregation queries |
| **Backend API** | Node.js + Express | Exposes RESTful JSON APIs, validates inputs, enforces referential integrity, centralizes error handling |
| **Frontend UI** | React 19 + Vite | Renders dashboard metrics, filters, incident detail drawer, timeline editor, and runbook library |
| **Testing & CI** | `node --test`, Supertest, `mongodb-memory-server`, GitHub Actions | Verifies API + DB integration workflows and frontend production builds automatically |

