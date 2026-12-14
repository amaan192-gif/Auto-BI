<div align="center">

# AutoBI

**Autonomous Conversational Business Intelligence Engine**

Turn natural language questions into interactive charts, KPI cards, and executive insights from any spreadsheet.

![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)
![Spring Boot](https://img.shields.io/badge/Gateway-Spring%20Boot%203.3-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![FastAPI](https://img.shields.io/badge/AI%20Engine-FastAPI%20%2B%20Pandas-009688?style=flat-square&logo=fastapi&logoColor=white)
![Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=flat-square&logo=google&logoColor=white)
![Supabase](https://img.shields.io/badge/Auth%20%26%20DB-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

[Live App](https://autobi-frontend-b7rk.onrender.com) · [Architecture](#architecture) · [Local Setup](#local-setup) · [Deployment](#render-deployment)

</div>

---

## Overview

**AutoBI** is a zero-code Business Intelligence platform built on a decoupled three-tier microservice architecture. Upload a `.csv`, `.xlsx`, `.xls`, or `.json` file and ask questions in plain English—AutoBI prunes the schema, selects the optimal chart type, and renders interactive Recharts visualizations with concise chat takeaways and detailed Canvas narratives.

---

## Key Features

| Feature | Description |
| :--- | :--- |
| **Natural Language to Charts** | Automatically chooses between Bar, Line, Pie, and Area charts with interactive tooltips. |
| **Dual-Layer Insights** | Concise 2-line answers in chat paired with deep executive narratives and KPIs in Canvas. |
| **Dynamic Schema Pruning** | Sends only relevant dimensions and metrics to Gemini to cut token overhead and latency. |
| **Offline Pandas Fallback** | Falls back to deterministic local aggregation if no API key is set or an LLM call fails. |
| **Session & Quota Security** | API keys stay in `sessionStorage`, while user auth and 50/day quotas run via Supabase + Spring Boot. |

---

## Architecture

| Tier | Folder | Tech Stack | Role |
| :--- | :--- | :--- | :--- |
| **Presentation** | `frontend/` | React, Vite, Recharts | Chat interface, interactive Canvas, Supabase Auth |
| **Gateway** | `backend-spring/` | Java 17, Spring Boot, JPA | Daily quota enforcement, chat persistence in PostgreSQL |
| **AI & Analytics** | `backend-python/` | Python, FastAPI, Pandas | File ingestion, schema pruning, Gemini synthesis & fallback |

---

## Local Setup

### 1. Python AI Engine
```bash
cd backend-python
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Spring Boot Gateway
```bash
cd backend-spring
mvn spring-boot:run
```

### 3. React Frontend
Add `frontend/.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then run:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Render Deployment

All three services are configured in `render.yaml` for one-click Blueprint deployment on Render:

1. Connect the repository in Render via **New + → Blueprint**.
2. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GATEWAY_URL`, and `VITE_PYTHON_API_URL` on `autobi-frontend`.
3. Add your deployed frontend URL (and `http://localhost:5173` for local dev) to **Supabase → Authentication → URL Configuration → Redirect URLs**.
