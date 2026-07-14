# Blobstation HRMS

Human Resource Management System — a comprehensive HRMS platform covering the full employee lifecycle.

## Modules

| Module | Features |
|---|---|
| **People** | Employee profiles (7 tabs), leave management, ticketing, announcements, onboarding, exit workflow, org hierarchy |
| **Asset Management** | Inventory, assignments, e-waste lifecycle, reports |
| **Document Management** | Private/Organization/Personal documents, DocuSeal signature workflows |
| **User Management** | Users, roles & scopes, module/menu/action-level permissions, email templates |
| **Job Portal** | Kanban boards, candidate pipeline, verification, migration to employee |

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 19 + Vite |
| Language | TypeScript (strict) |
| Routing | react-router-dom |
| State | Zustand (global) + React Query (server) |
| Forms | react-hook-form + zod |
| HTTP | Axios (shared client + interceptors) |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Auth | JWT (in-memory access token, httpOnly refresh cookie) |

## Architecture

```
src/
├── assets/          # Static files
├── shared/          # Generic toolkit (API client, UI primitives, config, utils)
├── features/        # Business domains (auth, people, asset, document, etc.)
├── store/           # Zustand stores
├── pages/           # Screen composition
├── routes/          # Path constants + route map
├── App.tsx          # Providers (BrowserRouter, QueryClient, ErrorBoundary)
└── main.tsx         # Entry point
```

All modules share common services: **Notification**, **Email**, **Workflow Engine**, **Audit & Logging**, **DocuSeal Signature**, and **S3 File Storage** — backed by a centralized PostgreSQL database.

## User Roles

| Role | Scope |
|---|---|
| **Super Admin** | User Management only (roles, permissions, email templates) |
| **Product Admin** | Per-module admin (employees, leaves, assets, documents) |
| **Standard User** | Own employee data, stepper form self-edit |
| **Guest User** | Limited read-only access (shared documents, announcements) |

## Getting Started

```bash
nvm use 20
cp .env.example env/dev.env
npm install
npm run dev
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build:dev` | TypeScript check + production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |

## Auth Flow

1. **Login** — `LoginForm` → `POST /auth/login`
2. **Token** — JWT decoded → user info + access token stored in Zustand
3. **Requests** — Axios interceptor attaches Bearer token
4. **Refresh** — On 401, interceptor calls `/auth/refresh` and retries
5. **Protection** — `ProtectedRoute` redirects unauthenticated users to `/login`
