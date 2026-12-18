# SAHAAY

> Connecting Care. Continuing Hope.

SAHAAY is a healthcare coordination platform for patients, doctors, field workers, and healthcare facilities. This repository contains the React/Vite frontend, FastAPI backend foundation, data-engineering workspace, FHIR/ABDM interoperability work, and the AI symptom-analysis service.

## Live demo

Once GitHub Pages finishes its first deployment, the app will be available at:

https://Ravi6277.github.io/SIH_2026_project_Sahaay/

## What is included

- Role-based patient, doctor, health-worker, and facility workflows
- Appointments, queues, referrals, follow-ups, records, vitals, prescriptions, diagnostics, and notifications
- Teleconsultation integration structure with Daily/WebRTC support
- FHIR and ABDM interoperability modules
- Longitudinal health-record timeline and analytics services
- AI-assisted symptom-analysis service using FastAPI and OpenAI integration points
- Data-quality, cohort, analytics, monitoring, backup, and Airflow pipeline work

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/` | React frontend source |
| `backend/` | FastAPI API, services, models, migrations, and tests |
| `extractedHokai/` | AI symptom-analysis service |
| `data-engineering/` | Pipelines, analytics, quality checks, and operational docs |
| `docs/` | FHIR mapping and technical documentation |
| `public/` | Static frontend assets |

## Run the frontend locally

Prerequisites: Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

## Run the backend locally

```bash
cd backend
python -m venv .venv
.venv\\Scripts\\activate       # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API documentation is then available at `http://localhost:8000/docs`.

## Deployment

The frontend deploys automatically to GitHub Pages through `.github/workflows/deploy.yml` whenever changes reach `main`. The Vite base path is configured for the repository name so static assets work on project pages.

## Healthcare safety

This is a hackathon/prototype codebase. It is not a medical device and must not be used for diagnosis or treatment without appropriate clinical validation, security review, privacy controls, consent, auditability, and qualified professional oversight. Never commit real patient data or API keys.

## License

No license has been declared yet. Add a license before distributing or reusing the project outside its intended hackathon/demo context.
