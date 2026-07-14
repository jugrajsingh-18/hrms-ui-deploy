# Project Setup Reference

> **Purpose:** Canonical checklist and standards for bootstrapping scalable React (Vite + TypeScript) frontends. This document defines the mandatory architecture, coding standards, AI workflow, project structure, CI/CD setup, and implementation conventions for all React repositories.

---

# Table of contents

1. Quick setup checklist
2. Repository baseline
3. Environment variables
4. ESLint and code quality
5. Coding standards and naming
6. Folder and architecture structure
7. Routing architecture
8. Application bootstrap workflow
9. API layer standards
10. React Query standards
11. Authentication session handling
12. Error handling standards
13. Accessibility standards
14. Performance standards
15. Testing standards
16. Security standards
17. Dependency governance
18. Docker and containerization
19. CI/CD — GitHub Actions
20. CI/CD — Bitbucket Pipelines
21. Cursor rules and AI workflow
22. Pull request and branching rules
23. Local development troubleshooting
24. New project handoff template

---

# 1. Quick setup checklist

| # | Item | Required |
|---|---|---|
| 1 | Node 20 LTS pinned in `.nvmrc` | Yes |
| 2 | React + Vite + TypeScript strict mode | Yes |
| 3 | Path alias `@/*` configured | Yes |
| 4 | ESLint flat config configured | Yes |
| 5 | Husky + lint-staged configured | Yes |
| 6 | Environment-based builds configured | Yes |
| 7 | Shared axios client configured | Yes |
| 8 | React Query configured | Yes |
| 9 | Zustand store configured | Yes |
| 10 | Protected routes configured | Yes |
| 11 | Docker setup added | Yes |
| 12 | CI/CD pipeline added | Yes |
| 13 | Cursor rules configured | Yes |
| 14 | AI skill docs configured | Yes |
| 15 | Responsive layout verified | Yes |
| 16 | Env schema validation configured | Yes |

---

# 2. Repository baseline

## Recommended stack

| Layer | Choice | Notes |
|---|---|---|
| Runtime | Node 20.x | Match CI and local |
| Bundler | Vite | Fast HMR |
| UI | React 19+ | StrictMode enabled |
| Language | TypeScript | Strict mode mandatory |
| Routing | react-router-dom | Centralized routing |
| HTTP | Axios | Shared client |
| Server State | React Query | API caching and sync |
| Global State | Zustand | Lightweight state management |
| Forms | react-hook-form + zod | Schema validation |
| Styling | Tailwind + shadcn/ui | Reusable components |
| Tables | TanStack Table | Advanced table handling |
| Charts | Recharts | Chart rendering |
| Testing | Vitest + RTL + MSW | Testing stack |
| Auth | OAuth / token session handling | Frontend auth flow |

---

# Root structure

```bash
.
├── .cursor/
│   └── rules/
├── .github/
│   └── workflows/
├── docs/
│   ├── SKILL.md
│   └── PROJECT-SETUP-REFERENCE.md
├── env/
│   ├── dev.env
│   ├── preprod.env
│   └── prod.env
├── .env.example
├── .gitignore
├── .nvmrc
├── Dockerfile
├── docker-compose.yml (optional)
├── eslint.config.js
├── nginx.conf
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
```

---

# package.json scripts

```json
{
  "scripts": {
    "dev": "dotenv -e env/dev.env vite",

    "start:dev": "dotenv -e env/dev.env vite",
    "start:preprod": "dotenv -e env/preprod.env vite",
    "start:prod": "dotenv -e env/prod.env vite",

    "build": "echo 'Use build:dev, build:preprod, or build:prod explicitly' && exit 1",

    "build:dev": "dotenv -e env/dev.env tsc -b && dotenv -e env/dev.env vite build",

    "build:preprod": "dotenv -e env/preprod.env tsc -b && dotenv -e env/preprod.env vite build",

    "build:prod": "dotenv -e env/prod.env tsc -b && dotenv -e env/prod.env vite build",

    "lint": "eslint .",

    "preview": "vite preview"
  }
}
```

---

# 3. Environment variables

## Rules

- Use only `VITE_*`
- Never commit secrets
- Use separate env files
- Keep `.env.example` updated
- Avoid hardcoded URLs
- Never access `import.meta.env` directly — always import from `src/shared/config/env.ts`

## Files

```bash
env/
├── dev.env
├── preprod.env
└── prod.env
```

## Example

```env
VITE_PUBLIC_URL=/
VITE_API_BASE_URL=
VITE_ENABLE_ANALYTICS=false
```

## Runtime validation

All `VITE_*` variables must be validated at startup using Zod. Never access `import.meta.env` directly in components or hooks — always import from the central env config.

Add this file at `src/shared/config/env.ts`:

```ts
import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_PUBLIC_URL: z.string(),
  VITE_ENABLE_ANALYTICS: z.string().transform(v => v === 'true'),
});

export const env = envSchema.parse(import.meta.env);
```

If a required variable is missing or invalid the app will throw at startup with a clear error message identifying exactly which variable is misconfigured — before any component renders.

---

# 4. ESLint and code quality

## Standards

- ESLint flat config mandatory
- Strict TypeScript rules
- Import ordering required
- Prettier formatting
- No explicit `any`
- No console logs in production
- No unused imports or variables

## Required tools

- ESLint
- Prettier
- Husky
- lint-staged

## Required rules

```js
{
  '@typescript-eslint/no-explicit-any': 'warn',
  '@typescript-eslint/no-unused-vars': 'error',
  'import/order': 'error',
  'custom-rules/no-console': 'warn',
  'custom-rules/require-data-testid': 'error'
}
```

## Import order

1. React/libraries
2. Internal aliases
3. Relative imports
4. Assets/styles

---

# 5. Coding standards and naming

| Artifact | Convention |
|---|---|
| Components | PascalCase |
| Hooks | camelCase + use |
| Variables | camelCase |
| Constants | SCREAMING_SNAKE_CASE |
| Test IDs | kebab-case |
| Env keys | SCREAMING_SNAKE_CASE |

## Rules

- No magic strings
- No hardcoded API URLs
- Avoid deep relative imports
- Use aliases
- Use barrel exports
- Avoid duplicate utilities

## Barrel export example

```ts
export * from './UserCard';
```

---

# 6. Folder and architecture structure

## Architecture approach

We follow a **Feature-Driven Clean Architecture**. This separates the "Toolkit" (reusable logic) from the "Business" (feature logic).

## Full src structure

```bash
src/
├── assets/             # Static files (images, fonts, global icons)
├── shared/             # The "Generic Toolkit" (No business logic here)
│   ├── api/            # Axios instance, base interceptors
│   ├── components/     # UI Primitives (Button, Modal, Input, Loader)
│   ├── config/         # App-wide config (env mapping, global settings)
│   ├── constants/      # Global enums, theme colors, static list data
│   ├── hooks/          # Global hooks (useTheme, useAuth, useDebounce)
│   ├── layouts/        # Page wrappers (MainLayout, DashboardLayout)
│   ├── types/          # Global TS interfaces (ApiResponse, Pagination)
│   └── utils/          # Pure functions (date formatting, calculation)
├── features/           # The "Business Domain" modules
│   └── <feature-name>/ # Example: "auth" or "users"
│       ├── api/        # Feature-specific Query/Mutation hooks
│       ├── components/ # Components exclusive to this feature
│       ├── hooks/      # Logic/State exclusive to this feature
│       ├── pages/      # Route entry points for this feature
│       ├── types/      # Feature-specific Data Models
│       └── index.ts    # Public API (Only exports needed outside)
├── store/              # Global state (Zustand stores)
├── pages/              # Functional Composition: Assembles features into full screens
├── routes/             # Routing Logic: Path constants and the <Routes> map
├── App.tsx             # Infrastructure: Global Providers & Root Router wrapper
└── main.tsx            # Entry point
```

## Routing vs. Composition (The "Glue" Layer)

To keep the architecture clean, we distinguish between **where** a route is defined and **what** it renders:

| Layer | Responsibility | Content |
|---|---|---|
| **App.tsx** | **Infrastructure** | Wraps the app in `QueryClientProvider`, `BrowserRouter`, `ThemeProvider`, and the root layout. |
| **routes/** | **Logic** | Defines the URL path constants (e.g., `/dashboard`) and the mapping logic (e.g., Public vs. Protected routes). |
| **pages/** (Root) | **Composition** | These are the "URL targets." They import components from `features/` to build a complete screen. |
| **features/** | **Domain** | Contains the actual business logic and sub-pages. A feature page is a "dumb" target that doesn't know about the global router. |

### Example Workflow:
1. **`routes/AppRouter.tsx`** defines `<Route path="/profile" element={<ProfilePage />} />`.
2. **`pages/ProfilePage.tsx`** imports `UserProfile` from `features/users` and `ActivityLog` from `features/activity`.
3. **`App.tsx`** renders `<AppRouter />` inside all necessary Providers.

## Mandatory Feature Structure

Every folder inside `features/` must follow this internal layout to ensure consistency:

```bash
features/my-feature/
├── api/          # useGetItems.ts, useUpdateItem.ts
├── components/   # FeatureSpecificCard.tsx
├── hooks/        # useFeatureLogic.ts
├── pages/        # MyFeaturePage.tsx
├── types/        # index.ts (interfaces)
└── index.ts      # Public API — MUST export only what's needed
```

## Rules

- **Shared is Generic:** If a component in `shared/` depends on a specific feature, it doesn't belong there.
- **Barrel Exports:** Features must only be accessed through their `index.ts`. Never import from `features/auth/api/...` directly; use `features/auth`.
- **Pages vs Features:** `pages/` at the root acts as a "glue" layer that imports components/pages from `features/` and maps them to routes.
- **State Location:** Server state stays in `features/api`, while complex global client state stays in `store/`.

---

# 7. Routing architecture

## Rules

- Centralized routing required
- Lazy loading mandatory
- Protected/public routes separated
- No hardcoded paths
- Route guards mandatory

## Example

```tsx
<Route element={<ProtectedRoute />}>
  <Route path={paths.dashboard} element={<Dashboard />} />
</Route>
```

## Route constants

```ts
export const adminPaths = {
  dashboard: '/admin/dashboard',
  users: '/admin/users',
  login: '/admin/login',
};
```

---

# 8. Application bootstrap workflow

## Provider order

```txt
BrowserRouter
→ React Query Provider
→ AxiosInterceptor
→ ThemeProvider
→ ErrorBoundary
→ Toaster
→ App
```

## Rules

- Interceptors inside Router
- Global providers only at app level
- ErrorBoundary required
- Shared providers only
- Zustand does not require a provider — access stores directly via hooks anywhere in the tree

---

# 9. API layer standards

## HTTP client

```ts
export const httpClient = axios.create({
  baseURL: env.VITE_API_BASE_URL,
});
```

## Rules

- Shared axios client mandatory
- Typed responses mandatory
- Interceptors required
- Centralized API URLs
- No inline API URLs
- No direct fetch usage

## Interceptor responsibilities

- **Authentication:** Automatically attach the Bearer token to every request.
- **Global Error Handling:** Centralized logic to handle HTTP errors:
  - **401:** Automatically trigger logout and redirect to login.
  - **403:** Show "Forbidden" toast notification.
  - **500:** Show "Server Error" toast notification.
  - **Default:** Show the error message from the backend via a global Toast.
- **Proactive Refresh:** Check token expiry and call the refresh API before the actual token dies.
- **Request Retries:** Automatically retry failed requests (idempotent ones) on network errors.

---

# 10. React Query standards

## Rules

- Centralize query keys
- No inline query keys
- Use feature-based query hooks
- Avoid direct API calls inside components
- Configure staleTime defaults
- Use mutation hooks

## Example structure

```bash
modules/users/api/
├── userApi.ts
├── userQueries.ts
└── userQueryKeys.ts
```

---

# 11. Authentication session handling

## Frontend responsibilities

- Store access token
- Attach auth headers
- Handle session expiry
- Handle refresh flow
- Route protection
- Role-based rendering
- Logout cleanup

## Token storage

- **Access token:** store in memory (Zustand store or module-level variable). Never in localStorage or sessionStorage.
- **Refresh token:** store in an httpOnly cookie set by the backend. If the backend does not support httpOnly cookies, localStorage is acceptable as a fallback — document the tradeoff explicitly in the project.
- **Rule:** Never store access tokens in localStorage or sessionStorage.

## Refresh strategy

On a 401 response, the Axios interceptor calls the refresh endpoint, updates the in-memory access token, and retries the original request once. If the refresh call also fails, trigger logout and redirect to login.

```ts
// Interceptor pattern (pseudocode)
httpClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      await refreshAccessToken(); // updates in-memory token
      return httpClient(error.config); // retry original request
    }
    triggerLogout();
  }
);
```

## Rules

- **Proactive Refresh:** Call the refresh token API *before* the access token expires (e.g., via a background timer or an interceptor check) to ensure seamless sessions.
- Centralized auth state
- Protected routes only
- No secrets in localStorage
- Clear cache on logout

---

# 12. Error handling standards

## Rules

- **Centralized Handling:** All standard HTTP errors (401, 403, 404, 500) must be handled in the **Axios Response Interceptor** to avoid repetitive `try/catch` blocks in components.
- **Global Toasts:** Use a centralized notification system (e.g., Sonner, React Toastify) within the interceptor to show error messages.
- **Local Handling:** Only use `try/catch` or React Query's `onError` for **feature-specific** business logic errors (e.g., "Username already taken").
- **Async states:** Every async screen must support:
  - loading
  - empty
  - error
  - success states

## Requirements

- Use ErrorBoundary globally
- Use fallback UI
- Standardize API error handling
- Use skeleton loaders over spinners

## Structure

```bash
shared/components/error-boundary/
```

---

# 13. Accessibility standards

## Requirements

- Semantic HTML mandatory
- Keyboard navigation support
- Focus visibility required
- Proper form labels required
- aria-label usage where necessary

---

# 14. Performance standards

## Requirements

- Lazy loading mandatory
- Route-level code splitting
- Memoize expensive renders
- Virtualization for large lists
- Optimized image loading
- Avoid unnecessary re-renders
- Ensure there are no redundant or unnecessary API calls. Use React Query caching, avoid duplicate requests in the same lifecycle, and batch requests where possible.

---

# 15. Testing standards

## Stack

- Vitest
- React Testing Library
- MSW (Mock Service Workers)

## Rules

- Component rendering tests
- API state tests
- Form validation tests
- Hook tests
- Integration tests

## Structure

```bash
Component.test.tsx
```

---

# 16. Security standards

## Rules

- Never expose secrets
- Avoid dangerouslySetInnerHTML
- Sanitize rendered HTML
- Validate external URLs
- Secure token handling
- Avoid sensitive localStorage usage

---

# 17. Dependency governance

## Rules

- Avoid duplicate libraries
- Prefer maintained libraries
- Remove unused packages
- Review bundle impact before installation
- Keep dependencies updated

---

# 18. Docker and containerization

## Dockerfile

```dockerfile
FROM nginx:1.25-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/ /usr/share/nginx/html

EXPOSE 80
```

## nginx config

```nginx
location / {
  try_files $uri /index.html;
}
```

## docker-compose

Optional for:
- multi-service orchestration
- reverse proxy setup
- frontend + backend local setup

---

# 19. CI/CD — GitHub Actions

## Required stages

- install
- lint
- type-check
- build
- docker build
- deploy

## Rules

- Fail on lint errors
- Use secrets
- Immutable image tags
- Pin action versions

## Starter template

```yaml
name: CI

on:
  push:
    branches: [develop, preprod, main]
  pull_request:
    branches: [develop]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npx tsc --noEmit

      - name: Build
        run: npm run build:prod
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}
          VITE_PUBLIC_URL: ${{ secrets.VITE_PUBLIC_URL }}
```

---

# 20. CI/CD — Bitbucket Pipelines

## Required stages

- install
- lint
- type-check
- build
- image
- deploy

## Rules

- Use secured variables
- Separate deploy stages
- Docker service support

---

# 21. Cursor rules and AI workflow

## Required structure

```bash
.cursor/
└── rules/
    ├── react-standards.mdc
    ├── routing-rules.mdc
    ├── api-rules.mdc
    ├── auth-rules.mdc
    └── testing-rules.mdc
```

## Required docs

```bash
docs/
├── SKILL.md
└── PROJECT-SETUP-REFERENCE.md
```

## AI workflow requirements

Before implementation AI must:
- search existing implementation first
- check reusable components
- check reusable hooks
- check reusable services
- check shared utilities
- reuse existing query keys
- follow feature boundaries
- follow routing standards
- follow naming standards

## AI restrictions

AI must NOT:
- create duplicate components
- create duplicate utilities
- hardcode routes
- hardcode API URLs
- bypass TypeScript types
- add inline business logic

---

# 22. Pull request and branching rules

## Branches

| Branch | Purpose |
|---|---|
| main | Production |
| preprod | Staging |
| develop | Integration |
| feature/* | Features |
| fix/* | Bug fixes |

## PR checklist

- Lint passed (no unused imports or variables)
- Type checks passed
- Build passed
- No secrets added
- Responsive verified
- Screenshots added
- `data-testid` added
- Env updates documented

## Commit standards

```txt
feat: add user listing
fix: resolve auth redirect issue
refactor: optimize API structure
```

---

# 23. Local development troubleshooting

| Problem | Fix |
|---|---|
| Port already in use | Kill the process or set `VITE_PORT` in your env file |
| Node version mismatch | Run `nvm use` — version is pinned in `.nvmrc` |
| Env variables undefined | Confirm file is named `dev.env` not `.env`, and the script uses `dotenv -e env/dev.env` |
| `@/*` alias not resolving | Confirm the alias is defined in both `tsconfig.json` and `vite.config.ts` |
| React Query cache stale after logout | Confirm `queryClient.clear()` is called in the logout handler |

---

# 24. New project handoff template

```md
## Local development

1. nvm use 20
2. Copy .env.example → env/dev.env
3. npm ci
4. npm run dev

## Quality gates

- npm run lint
- npm run build:dev

## Structure

See docs/PROJECT-SETUP-REFERENCE.md

## Deploy

- develop → dev
- preprod → staging
- main → production
```

---

# Reference implementation

This repository implements:

- Feature-first architecture
- Shared reusable layer
- React Query standards
- Zustand state management
- ESLint flat config
- Environment-based builds
- Axios interceptors
- Protected routes
- Error boundaries
- Docker + nginx hosting
- GitHub workflows
- Bitbucket pipelines
- Cursor AI rules
- Reusable module architecture

Copy reusable standards and architecture only — never secrets or environment-specific values.

---