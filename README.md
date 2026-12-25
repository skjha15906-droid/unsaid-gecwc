# UNSAID – GECWC

> **"Your Campus. Your Stories. Your Identity."**

An anonymous, human-moderated college confession platform built for **Government Engineering College West Champaran (GECWC)**.

## Architecture & Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, Zod, bcryptjs, jsonwebtoken
- **Database:** MongoDB / MongoDB Atlas
- **Security:** Helmet, Express Rate Limit, HPP, HTTP-only JWT cookies, HMAC-signed CAPTCHA, anonymous session tokens (no raw IP storage), XSS & NoSQL operator sanitization, strict CORS & origin checks.

## Folder Structure

```text
unsaid-gecwc/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── constants/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── scripts/seedAdmin.js
│       └── utils/
└── frontend/
    ├── .env.example
    ├── vercel.json
    ├── package.json
    └── src/
        ├── admin/
        ├── components/
        ├── constants/
        ├── pages/
        └── services/
```

## Local Installation

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI, JWT_SECRET, ANON_SESSION_SECRET, and admin credentials
npm install
npm run seed:admin
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API runs on `http://localhost:5000`.

## Creating an Admin Account

Admin credentials are never hardcoded in the frontend. Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` in `backend/.env` and run:

```bash
cd backend
npm run seed:admin
```

Then sign in at `/admin/login`.

## Deployment Guide

### Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access from Render.
3. Copy the `mongodb+srv://...` connection string.

### Backend (Render)
1. Create a new **Web Service** on Render pointing to `backend/`.
2. Build command: `npm install`
3. Start command: `npm start`
4. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<random-64-char-secret>`
   - `ANON_SESSION_SECRET=<random-64-char-secret>`
   - `CLIENT_URL=https://your-vercel-app.vercel.app`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
5. Run `npm run seed:admin` once via the Render Shell.

### Frontend (Vercel)
1. Import the project on Vercel with Root Directory set to `frontend/`.
2. Set environment variable:
   - `VITE_API_URL=https://your-render-api.onrender.com/api`
3. Deploy. `frontend/vercel.json` handles SPA routing automatically.
