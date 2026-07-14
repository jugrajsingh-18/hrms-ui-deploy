# HRMS Frontend Skill

## Stack
- Next.js 16 (App Router)
- TypeScript strict mode
- Tailwind CSS v4 + shadcn/ui
- Zustand (state management)
- Axios (HTTP client)
- react-hook-form + zod (forms)

## Architecture
- Feature-driven clean architecture
- `src/shared/` - Generic toolkit (reusable)
- `src/features/` - Business domains
- `src/store/` - Global Zustand stores
- `src/routes/` - Route path constants

## Commands
- `npm run dev` - Start dev server
- `npm run build` - Production build
- `npm run lint` - Lint code

See `docs/REACT_PROJECT_SETUP_REFERENCE.md` for full standards.
