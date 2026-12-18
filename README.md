# SAHAAY

<p align="center">
  <strong>Connecting Care. Continuing Hope.</strong><br />
  A coordinated healthcare experience for patients, doctors, health workers, and facilities.
</p>

<p align="center">
  <a href="https://Ravi6277.github.io/SIH_2026_project_Sahaay/"><img src="https://img.shields.io/badge/Live%20Demo-Open%20SAHAAY-0f766e?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open live demo" /></a>
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay"><img src="https://img.shields.io/badge/Source%20Code-GitHub-111827?style=for-the-badge&logo=github&logoColor=white" alt="View source code" /></a>
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay/issues"><img src="https://img.shields.io/badge/Feedback-Open%20an%20Issue-d97706?style=for-the-badge&logo=github&logoColor=white" alt="Open an issue" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/github/actions/workflow/status/Ravi6277/SIH_2026_project_Sahaay/deploy.yml?branch=main&label=Pages%20deployment&logo=githubactions&logoColor=white" alt="Pages deployment status" />
  <img src="https://img.shields.io/github/last-commit/Ravi6277/SIH_2026_project_Sahaay?logo=git&logoColor=white" alt="Last commit" />
  <img src="https://img.shields.io/github/license/Ravi6277/SIH_2026_project_Sahaay?logo=apache&logoColor=white" alt="Apache License 2.0" />
  <img src="https://img.shields.io/badge/React-Vite-646CFF?logo=react&logoColor=white" alt="React and Vite" />
  <img src="https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white" alt="FastAPI and Python" />
</p>

<p align="center">
  <img src="src/assets/hero.png" width="180" alt="SAHAAY connected-care visual" />
</p>

## Product overview

SAHAAY is a healthcare coordination platform designed to keep the full care journey connected — from registration and primary assessment to consultation, referrals, diagnostics, prescriptions, records, and follow-up.

It brings four perspectives into one coordinated system:

| Role | What they can do |
| --- | --- |
| **Patient** | Track records and vitals, book appointments, upload reports, review medicines, and use the symptom checker. |
| **Doctor** | Review patient context, manage appointments, conduct consultations, send referrals, and coordinate follow-ups. |
| **Health worker** | Capture field visits, coordinate facilities, manage referrals, and support continuity of care. |
| **Facility** | Monitor queues, patients, referrals, inventory, analytics, and operational capacity. |

## Why SAHAAY

- **One continuous record** — care history follows the patient across facilities.
- **Role-based workflows** — each person sees the information and actions they need first.
- **Care coordination** — appointments, queues, referrals, diagnostics, prescriptions, and follow-ups stay connected.
- **Interoperability-ready** — FHIR and ABDM modules provide a foundation for standards-based exchange.
- **AI-assisted support** — symptom-analysis flows are designed to assist triage, never replace qualified clinical judgement.
- **Built for access** — the experience is designed for rural and underserved communities, including low-connectivity contexts.

## Explore the live experience

<p>
  <a href="https://Ravi6277.github.io/SIH_2026_project_Sahaay/"><strong>Open the live demo →</strong></a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay/issues">Share feedback →</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay/actions">View deployments →</a>
</p>

The public demo is a frontend prototype backed by representative data and integration points. Do not enter real patient information.

## Feature map

### Patient experience

- Patient dashboard and longitudinal health timeline
- Appointments, follow-ups, referrals, medicines, diagnostics, messages, and notifications
- Vitals tracking and lab-report upload flows
- AI-assisted symptom checker with triage guidance
- Video consultation integration structure

### Clinical and operational experience

- Doctor dashboards for appointments, patients, referrals, and follow-ups
- Health-worker workflows for field coordination and facility referrals
- Facility dashboards for patients, referrals, inventory, messages, and analytics
- Queue, notification, prescription, encounter, and record foundations

### Platform foundations

- FastAPI service layer with models, repositories, schemas, and API routers
- FHIR resource mapping and ABDM interoperability modules
- Data-quality, cohort, analytics, monitoring, backup, and Airflow workspace
- GitHub Actions build and GitHub Pages deployment

## Architecture at a glance

```text
React / Vite frontend
        │
        ├── Role-based dashboards
        ├── Patient journey and symptom checker
        └── Shared UI, i18n, motion, and accessibility patterns
        │
FastAPI backend foundation
        │
        ├── Authentication, patients, appointments, referrals, diagnostics
        ├── FHIR and ABDM interoperability
        └── Analytics, notifications, integrations, and audit foundations
        │
Data and AI workspace
        ├── Data engineering and quality pipelines
        └── AI symptom-analysis service integration points
```

## Repository structure

| Directory | Purpose |
| --- | --- |
| [`src/`](src/) | Main React/Vite frontend source |
| [`backend/`](backend/) | FastAPI API, services, models, repositories, migrations, and tests |
| [`data-engineering/`](data-engineering/) | Pipelines, analytics, data quality, and operations |
| [`docs/`](docs/) | FHIR mappings and technical documentation |
| [`public/`](public/) | Static assets and landing-page resources |
| [`.github/workflows/`](.github/workflows/) | Automated GitHub Pages deployment |

## Run locally

### Prerequisites

- Node.js 20+
- npm 10+
- Python 3.11+ for backend work

### Frontend

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run lint
npm run build
```

### Backend

```bash
cd backend
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\activate
```

macOS/Linux:

```bash
source .venv/bin/activate
```

Install and run the API:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API documentation: [`http://localhost:8000/docs`](http://localhost:8000/docs)

## Configuration

Copy the backend example environment file before enabling integrations:

```bash
cp backend/.env.example backend/.env
```

Keep secrets local. Never commit API keys, credentials, production connection strings, or real patient data.

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow installs dependencies, runs the production build, uploads the `dist/` artifact, and publishes it through GitHub Pages.

Live URL: **[Ravi6277.github.io/SIH_2026_project_Sahaay](https://Ravi6277.github.io/SIH_2026_project_Sahaay/)**

## Contributing

1. Create a feature branch.
2. Keep changes focused and document user-facing behavior.
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Open an issue first for larger product or architecture changes.

Please avoid including real healthcare data in issues, pull requests, screenshots, or test fixtures.

## Healthcare safety and privacy

SAHAAY is a hackathon/prototype codebase. It is not a medical device and must not be used for diagnosis or treatment without appropriate clinical validation, security review, privacy controls, consent, auditability, and qualified professional oversight. AI outputs are informational and must not replace a qualified healthcare professional.

## License

This project is licensed under the [Apache License 2.0](LICENSE). See the license file for the full terms, permissions, conditions, and limitations.

<p align="center">
  <a href="https://Ravi6277.github.io/SIH_2026_project_Sahaay/"><strong>Launch SAHAAY</strong></a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay">View source</a>
  &nbsp;&nbsp;•&nbsp;&nbsp;
  <a href="https://github.com/Ravi6277/SIH_2026_project_Sahaay/issues">Report an issue</a>
</p>
