# API Studio — MERN API Testing Platform

A full-stack API client built with MongoDB, Express, React, and Node.js. The UI uses **Tailwind CSS** with a clean white background, indigo-500 primary buttons, and slate/indigo accents.

## Features
- JWT register/login with bcrypt password hashing
- JWT stored in an HttpOnly cookie (not localStorage)
- `cookie-parser` middleware and cookie-based protected routes
- Axios configured with `withCredentials: true`
- Protected React routes and authenticated API endpoints
- GET, POST, PUT, PATCH, DELETE requests
- Query parameters, custom headers, JSON body
- Bearer token and API-key authentication helpers
- Response status, duration, headers, and formatted body
- Per-user request history, search, delete, and rerun
- Server-side validation, request-size limits, and centralized errors
- Basic SSRF protections: only HTTP(S), reject localhost/private/reserved IP literals, and block redirects

> Security note: this is a learning/demo foundation, not a hardened public multi-tenant service. Before public deployment, add network-level egress controls, DNS-rebinding protection, rate limiting, audit logging, secret encryption, and stronger abuse controls. Avoid sending production secrets to untrusted APIs.

## Requirements
- Node.js 20+
- MongoDB 6+ (local or Atlas)
- npm

## Project structure
```text
api-studio-mern/
  frontend/   React + Vite + Tailwind CSS
  backend/    Express + MongoDB + Mongoose
```

## 1. Configure backend
```bash
cd backend
cp .env.example .env
npm install
```
Set `MONGO_URI` and a long random `JWT_SECRET` in `backend/.env`.

Start backend:
```bash
npm run dev
```
Backend defaults to `http://localhost:5000`.

## 2. Configure frontend
In a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown (normally `http://localhost:5174` in this project). The backend `CLIENT_URL` must match this exact origin.

## 3. Build for production
```bash
cd frontend && npm run build
```
Run the backend with `npm start` after setting production environment variables. Serve the frontend `dist/` folder using a static host or reverse proxy.

## API routes
| Method | Route | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Yes | Current user |
| POST | `/api/auth/logout` | No | Clear the authentication cookie |
| POST | `/api/requests/execute` | Yes | Execute and save API test |
| GET | `/api/history` | Yes | List own history |
| GET | `/api/history/:id` | Yes | Read one history item |
| POST | `/api/history/:id/rerun` | Yes | Rerun saved request |
| DELETE | `/api/history/:id` | Yes | Delete own history item |

## Git repositories
The `frontend/` and `backend/` folders each contain their own `.gitignore` and `README.md`. Initialize them as independent repositories:
```bash
cd frontend && git init && git add . && git commit -m "Initial frontend"
cd ../backend && git init && git add . && git commit -m "Initial backend"
```

## Cookie authentication notes
- The backend sets `api_studio_token` as an HttpOnly cookie after register/login.
- The browser sends it automatically because the frontend Axios client uses `withCredentials: true`.
- `cookie-parser` reads the cookie and `protect` middleware verifies the JWT.
- Logout clears the cookie. The frontend never reads or stores the JWT.
- For a frontend and backend hosted on different sites, configure HTTPS and review `SameSite=None; Secure`, plus CSRF protection. Keep CORS restricted to your exact frontend origin.

## Validation and safety
- Client and server validate required fields and allowed HTTP methods.
- Request bodies are limited; response bodies are capped before persistence.
- The backend blocks non-HTTP(S) protocols, local/private IP literals, and redirects.
- Never store or commit `.env`; `.env.example` contains placeholders only.
- History is scoped to the authenticated user.
