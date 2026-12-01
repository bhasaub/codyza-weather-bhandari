# Codyza Weather — v0.3

A Next.js weather dashboard that requests real weather, forecasts, locations and modeled air quality from Open-Meteo through server-side endpoints. This release reorganizes the existing starter; it is not the completed production submission.

## Local setup

Use Node.js 22.18+ (Node 24 LTS recommended) and npm.

```sh
npm install
npm test
npm run build
npm run dev
```

Open http://localhost:3000. No paid API key is needed for eligible noncommercial development. Review provider and hosting terms before deploying.

If upgrading from an already working v0.2 installation, keep a backup. To retain your exact dependency versions, copy its `package.json` and `package-lock.json` into this new folder, then run `npm pkg set version=0.3.0 'scripts.test=node --test tests/*.test.mjs' 'scripts.typecheck=tsc --noEmit' 'engines.node=>=22.18.0'` and `npm install`. The included manifest targets the Next.js 16.4.6 upgrade suggested in the earlier audit output; its registry availability was not independently checked here. Commit the generated lockfile.

## Architecture

| Directory | Responsibility |
| --- | --- |
| `app/` | Next.js page, layout, global styles and API routes |
| `components/` | Small dashboard UI components |
| `hooks/` | Data fetching, refresh, location search, local storage and clock |
| `lib/` | Shared types, location and weather utilities, browser API client |
| `lib/server/` | Provider integration, caching and timeouts; imported only by server routes |
| `tests/` | Automated unit tests for deterministic utility logic |
| `.github/workflows/` | Automated tests and production build on push or pull request |

The browser calls the app's API routes, which validate input and call the provider service. Favorites and recent searches still live in browser storage. There is no database in this release.

## API reference

| Method and route | Parameters | Result |
| --- | --- | --- |
| `GET /api/search` | `q=London` (2–100 characters) | Matching provider locations |
| `GET /api/weather` | `lat=51.5&lon=-0.12&unit=metric` | Current conditions, hourly and 14-day forecasts; unit may be metric or imperial |
| `GET /api/air-quality` | `lat=51.5&lon=-0.12` | Modeled air-quality readings |

Invalid input returns HTTP 400. Provider failures return HTTP 502 with an error message. Cache revalidation intervals are 5 minutes (weather), 15 minutes (air quality) and 60 minutes (search). Weather and air quality refresh in the browser at their respective intervals. Requests are canceled when the selected location changes.

## Automated checks

`npm test` runs 12 unit tests using Node's built-in test runner; no test dependency is needed. These cover location validation, favorites, recent searches, WMO weather codes, missing weather values, forecast indexing and visibility conversion. They do not exercise real API responses or browser UI. `npm run build` checks Next.js production compilation. `npm audit` checks dependency advisories. The GitHub Actions workflow requires the generated `package-lock.json` to be committed.

The 12 unit tests passed in the authoring environment using Node 22.16 with `--experimental-strip-types`. Dependency installation and the Next.js build could not be verified there because npm registry access was unavailable. Verify the build and live API behavior locally before deployment.

## Deployment plan

1. Run `npm install`, `npm audit`, `npm test`, and `npm run build` locally. Resolve errors before proceeding.
2. Create a GitHub repository and push the source, including `package-lock.json` and `.github/workflows/checks.yml`. Do not commit `.env.local` or `node_modules`.
3. Once provider/hosting use is confirmed eligible, import the repository into Vercel as a Next.js project. Use its standard Next.js build settings.
4. After deploying, test the public URL, search, forecasts, unit switches and error handling. Put the verified live URL in this README. Do not claim deployment until the URL works.

## Still required before submission

- Authentication, persistent database, user dashboard, saved comparisons, preferences and notifications.
- Interactive map/radar, severe alerts, historical data, charts and city comparisons, airport/country search coverage.
- Distributed rate limiting, persistent usage logs, admin dashboard and production system health.
- Professional branding, verified Codyza link, production URL, schema/ER diagram, full deployment instructions and end-to-end testing.

Free Open-Meteo access is for eligible noncommercial use; verify licensing and hosting eligibility before public production deployment. No live deployment has been created in this release.
