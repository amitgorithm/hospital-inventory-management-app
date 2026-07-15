# 🏥 MedTrack — Hospital Inventory & Asset Management System

A full-stack web application for managing hospital equipment, departments, maintenance schedules, and asset allocations.

**Student:** Amit Manoj Jape · **Roll No:** 2314500286 · BCA Final Year Project

---

## ✨ Features

- 🔐 JWT-based authentication (admin login)
- 📊 Dashboard with live stats and charts (equipment status, department distribution, maintenance trend)
- 📦 Full asset CRUD with search, status & category filters, warranty tracking
- 🏢 Department management with per-department asset counts
- 🔧 Maintenance records with status tracking and cost summaries
- 🔁 Asset allocation & return workflow
- 📈 Analytics & printable reports with warranty alerts and department-wise valuation
- 💰 Indian currency formatting (₹) throughout

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Chart.js, React Router, Axios, lucide-react |
| Backend | Node.js, Express.js, JWT, bcryptjs |
| Database | PostgreSQL |
| Deployment | Vercel (frontend) · Render (backend) |

---

## 📁 Project Structure

```
/
├── client/     React frontend (deploy to Vercel)
├── server/     Node/Express backend (deploy to Render)
├── vercel.json
└── README.md
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL running locally

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd BCA-FY-Project
```

### 2. Set up the backend
```bash
cd server
npm install
cp .env.example .env      # then edit DATABASE_URL and JWT_SECRET
```

Edit `server/.env` with your PostgreSQL connection string, e.g.:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/hospital_ims
```

### 3. Create and seed the database
```bash
psql -U postgres -c "CREATE DATABASE hospital_ims;"
npm run seed
```

### 4. Run the backend
```bash
npm run dev        # http://localhost:5000
```

### 5. Set up and run the frontend (new terminal)
```bash
cd client
npm install
npm run dev        # http://localhost:5173
```

### 6. Open the app
Visit **http://localhost:5173**

**Demo login:** `admin@hospital.com` / `admin123`

---

## ☁️ Deployment

### Backend → Render
1. Create a new Web Service pointing at the `server/` directory.
2. Build command: `npm install` · Start command: `npm start`
3. Set environment variables:
   - `DATABASE_URL` (your production Postgres URL)
   - `JWT_SECRET` (a long random string)
   - `NODE_ENV=production`
   - `CLIENT_URL` (your Vercel frontend URL)
4. Run the seed once from the Render shell: `npm run seed`

### Frontend → Vercel
1. Import the repo into Vercel — it auto-detects `vercel.json`.
2. Set the `VITE_API_URL` environment variable to your Render backend URL, e.g. `https://your-backend.onrender.com/api`.
3. Vercel auto-deploys on every push to the main branch.

---

## 🔑 API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/assets` | List assets (supports `search`, `status`, `category`, `department_id`) |
| GET | `/api/assets/stats` | Asset statistics for the dashboard |
| GET/POST/PUT/DELETE | `/api/assets/:id` | Asset CRUD |
| GET/POST/PUT/DELETE | `/api/departments` | Department CRUD |
| GET/POST/PUT/DELETE | `/api/maintenance` | Maintenance record CRUD |
| GET/POST | `/api/allocations` | Allocations, plus `PUT /:id/return` |
| GET | `/api/reports/summary` | Aggregated report data |

All endpoints except `/auth/login` require a `Bearer <token>` header.
