# Codyza Weather
A modular Next.js/TypeScript global weather dashboard, using live weather data and a Supabase PostgreSQL backend. Developed as a Codyza project. Powered by Codyza — https://www.codyza.com/.

**Live production URL:** add the verified deployment URL after deployment (not deployed by this source update).

## Features
Live location search, current conditions, forecasts, air quality, timezone and unit switching, interactive map, past radar, historical weather, temperature/wind/rain charts, city comparisons, weather backgrounds, guest storage, Supabase email/password auth, persistent saved locations and history, subscriptions, in-app notification history, admin analytics, cache, rate limiting and error states. No hard-coded live forecasts. Alert coverage and email delivery depend on provider configuration.

## Start
```sh
npm install
npm run import:locations
npm test
npm run build
npm run dev
```
Open http://localhost:3000. Copy `.env.example` to `.env.local` and configure Supabase only after running the schema. See the deployment guide for exact steps. Do not commit credentials. Local guest mode can run without database configuration. The public location dataset must be imported for full airport/country lookup.

## Structure
- `app/` — Next.js pages, global styles and API endpoints
- `components/` — weather panels, map, auth and dashboards
- `hooks/` — reusable resource, location and account behavior
- `lib/` — types, pure utilities and server services
- `lib/supabase/` — separate browser and server clients
- `supabase/` — SQL schema, RLS, quotas, metrics and maintenance
- `scripts/`, `data/` — source-backed airport and country index
- `public/` — user-provided logo and other static assets
- `tests/` — Node test runner unit tests
- `.github/workflows/` — continuous integration checks

## Documentation
- [Setup and deployment](docs/DEPLOYMENT.md)
- [API reference](docs/API.md)
- [Database schema and ER diagram](docs/DATABASE.md)
- [Testing checklist](docs/TESTING.md)
- [Location data attribution](data/README.md)

## Important release limitations
Free services have quotas and non-commercial restrictions; confirm eligibility. NWS alerts cover the US; optional external alerts provider requires appropriate coverage/plan. In-app notification checks only run on the open account dashboard. Supabase SMTP must be configured for public email workflows. This code update is not a completed live deployment; execute the checks in `docs/TESTING.md` before submission. Never publish private keys or test account passwords in this repository.

## Live Demo

https://codyza-weather-bhandari.vercel.app

Developed by Bhandari | Powered by Codyza