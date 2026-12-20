# CampusFix — Smart Campus Issue Reporting and Resolution Platform

> **SWYNEX Technologies Full Stack Development Internship**

CampusFix is a full-stack web application that enables students and campus staff to report infrastructure and facility maintenance problems, track issue statuses, update assignments, and manage resolutions through a centralized dashboard backed by FastAPI and MongoDB.

**GitHub Repository:** https://github.com/GauthamHarishvar/SWYNEX-Frontend-Integeration

---

## Problem Statement

Campus maintenance reporting in colleges often relies on scattered emails, verbal complaints, or paper logbooks. This leads to:

- No single portal for reporting electrical, plumbing, classroom, or hostel issues.
- Limited visibility into whether a reported problem has been reviewed, assigned, or resolved.
- Unorganized maintenance tracking without consistent priority levels or status updates.
- Lack of persistent historical records of campus maintenance requests.

---

## Proposed Solution

CampusFix provides a clean, centralized web dashboard connected to a REST API and MongoDB database:

- Students and staff can submit maintenance issues with standardized categories, priorities, and locations.
- Each issue automatically receives a unique tracking number (for example, `CF-2026-2EE4C6`) and starts with status `Submitted`.
- Administrators or staff can search, filter, inspect, update statuses (`Submitted` → `Acknowledged` → `Assigned` → `In Progress` → `Resolved` → `Closed` / `Rejected`), assign technicians, and delete resolved or invalid records.

---

## Key Features

- **Dashboard Overview:** Live summary counts (`Total Issues`, `Submitted Issues`, `In Progress`, `Resolved Issues`) and a recent issues table fetched from MongoDB.
- **Issue Reporting Form:** Client-side and Pydantic backend validation for title, description, category, location, reporter name, and priority.
- **Issue Management:** Paginated table with search by title or issue number, status/category filters, and edit/delete actions.
- **Issue Details & Editing:** Dedicated detail view, read-only auto-generated metadata (`_id`, `issue_number`, `created_at`, `reported_by`), editable fields via `PATCH`, and confirmation modal before deletion.
- **Health Monitoring:** `GET /api/v1/health` reports API and MongoDB connectivity on the About page.
- **Interactive API Docs:** Built-in Swagger UI and ReDoc generated automatically by FastAPI.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router |
| **Backend** | Python, FastAPI, Pydantic, PyMongo, Uvicorn, Pytest, HTTPX |
| **Database** | MongoDB |

---

## System Architecture Overview

```text
React + TypeScript SPA (Vite — http://localhost:5173)
        │
        │  HTTP / JSON (Axios via VITE_API_BASE_URL)
        ▼
FastAPI REST API (Uvicorn — http://127.0.0.1:8000/api/v1)
        │  Pydantic Validation + CORS Middleware
        ▼
MongoDB Database (localhost:27017 / MongoDB Atlas)
        └─ Database: campusfix | Collection: issues
```

Detailed architecture, database design, API contracts, workflows, and security documentation are available in [`docs/`](docs/).

---

## Repository Structure

```text
SWYNEX-CampusFix/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   └── issue.py         # Pydantic request/response schemas & enums
│   │   ├── routes/
│   │   │   └── issues.py        # Issue CRUD REST endpoints
│   │   ├── database.py          # PyMongo client & MongoDB connection check
│   │   └── main.py              # FastAPI app, CORS config, health endpoint
│   ├── tests/
│   │   └── test_issues.py       # Pytest API, validation, and CORS tests
│   ├── .env.example
│   ├── README.md
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/          # Sidebar, Header, StatCard, IssueTable, StatusBadge, ConfirmDialog
│   │   ├── pages/               # Dashboard, Issues, ReportIssue, IssueDetails, EditIssue, About
│   │   ├── services/            # Axios client (api.ts) & issueService.ts
│   │   ├── types/               # TypeScript Issue types matching backend schemas
│   │   ├── App.tsx              # Layout shell & React Router routes
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/                        # Architecture & design documentation
├── screenshots/                 # Application screenshots directory
├── .gitignore
├── LICENSE
└── README.md
```

---

## Prerequisites & MongoDB Setup

- **Python** 3.11+
- **Node.js** 18+ and **npm**
- **MongoDB** (local MongoDB Community Server running on `mongodb://localhost:27017`, or a MongoDB Atlas connection string)

---

## Installation & Running Locally

### 1. Clone the Repository

```bash
git clone https://github.com/GauthamHarishvar/SWYNEX-Frontend-Integeration.git
cd SWYNEX-Frontend-Integeration
```

### 2. Backend Setup & Run

```bash
cd backend
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

*(On Windows PowerShell, use `Copy-Item .env.example .env`.)*

### 3. Frontend Setup & Run

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev -- --port 5173
```

Open **http://localhost:5173** in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `DATABASE_NAME` | Target MongoDB database name | `campusfix` |
| `CORS_ORIGINS` | Allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for the FastAPI REST API | `http://127.0.0.1:8000/api/v1` |

---

## API Endpoint Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Check API status and MongoDB connectivity |
| `POST` | `/api/v1/issues` | Create a new campus issue |
| `GET` | `/api/v1/issues` | List issues with pagination (`page`, `limit`) and `status` / `category` filters |
| `GET` | `/api/v1/issues/{issue_id}` | Retrieve a single issue by MongoDB `ObjectId` |
| `PATCH` | `/api/v1/issues/{issue_id}` | Update editable issue fields |
| `DELETE` | `/api/v1/issues/{issue_id}` | Delete an issue by `ObjectId` |

### Swagger Documentation
With the backend running locally, open:
- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc

---

## Running Tests & Production Build

### Backend Tests (`Pytest`)
```bash
cd backend
.\.venv\Scripts\pytest.exe -v
```

### Frontend Build (`TypeScript + Vite`)
```bash
cd frontend
npm run build
```

---

## Documentation Index

| Document | Description |
| --- | --- |
| [01-project-overview.md](docs/01-project-overview.md) | Problem context, scope, and user roles |
| [02-system-architecture.md](docs/02-system-architecture.md) | Layered architecture and data flow |
| [03-database-design.md](docs/03-database-design.md) | MongoDB collection schemas and indexes |
| [04-api-documentation.md](docs/04-api-documentation.md) | REST API specifications |
| [05-frontend-architecture.md](docs/05-frontend-architecture.md) | Screen inventory, components, and wireframes |
| [06-user-workflows.md](docs/06-user-workflows.md) | End-to-end workflows and status transitions |
| [07-security-and-scalability.md](docs/07-security-and-scalability.md) | Security and scalability design |

---

## Screenshots

Captured screenshots can be placed in [`screenshots/`](screenshots/):
- `screenshots/dashboard.png` — Dashboard overview
- `screenshots/report-issue.png` — Report issue form
- `screenshots/issue-management.png` — All issues table and filters
- `screenshots/issue-details.png` — Issue details view
- `screenshots/swagger-docs.png` — FastAPI Swagger UI

---

## Future Enhancements

- JWT user authentication and role-based access control (`Student`, `Administrator`, `Maintenance Staff`).
- Image attachment uploads for reported issues.
- In-app notifications and audit log history.
- Operational analytics charts for maintenance resolution times.

---

## Contributors

- **GauthamHarishvar** — Full Stack Development Intern, SWYNEX Technologies
