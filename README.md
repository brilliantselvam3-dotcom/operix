# OPERIX — Enterprise Operations & Industrial Intelligence Platform

**Optimize. Connect. Operate.**

OPERIX is a full-stack enterprise operations management platform built with **FastAPI + SQLite** and **React + TypeScript + Tailwind CSS + Recharts**.

## Quick Start

### 1. Start the Backend (FastAPI)
```bash
cd backend
.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Start the Frontend (Vite + React)
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Role Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@operix.io` | `OperixAdmin!2026` |
| Manager | `manager@operix.io` | `OperixManager!2026` |
| Staff | `staff@operix.io` | `OperixStaff!2026` |

## Testing

```bash
backend/.venv/bin/pytest backend/tests/test_operix_api.py -v
npm --prefix frontend run build
```
