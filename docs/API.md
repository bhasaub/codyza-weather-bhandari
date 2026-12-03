# API reference
All endpoints are GET and same-origin. Public weather routes return JSON; HTTP 400 invalid input, 429 exceeded quota, 502 provider failure, 503 database or cache unavailable. Errors use `{ "error": "message" }`. No credential is included in responses. All coordinate parameters are decimal `lat` and `lon` (±90/±180). `unit=metric|imperial` defaults to metric.

| Route | Parameters | Response | Cache TTL |
|---|---|---|---|
| `/api/weather` | lat, lon, unit | Open-Meteo current, hourly and 14-day daily forecast, units, timezone | 5 min |
| `/api/air-quality` | lat, lon | Current AQI, PM2.5, PM10, ozone, units | 15 min |
| `/api/search` | q (2–100 characters) | Place array (`name`, `latitude`, `longitude`, optional country/admin1) | 1 hour |
| `/api/history` | lat, lon, unit, date (YYYY-MM-DD before today) | `{date,max,min,rain,wind,units,timezone}` | 24 hours |
| `/api/alerts` | lat, lon | `{supported,source,alerts,note}`; unsupported coverage is explicit | 5 min |
| `/api/radar` | none | `{frames:[{time,url}]}`; frame time Unix seconds UTC | 5 min |
| `/api/admin` | authorized admin cookie | aggregate usage, errors, cache, active users, top search matches | none |
| `/api/health` | authorized admin cookie | `{api,database}` | none |

Examples: `/api/weather?lat=32.7555&lon=-97.3308&unit=imperial` and `/api/search?q=Tokyo`.

## Authentication and persistent user data
Supabase Auth provides email/password signup/login/logout and PKCE password recovery. Server pages `/account` and `/admin` validate sessions with `auth.getUser()`. Browser CRUD uses Supabase authenticated requests under row-level security (RLS). Every user-owned row is scoped to `auth.uid()`. Admin membership is managed directly by an authorized database operator, never by the browser.

## Caching and rate limiting
Coordinates are rounded to 3 decimal places for weather queries/cache keys. PostgreSQL stores cached JSON with expiry. A SQL atomic quota function enforces a shared global limit of 180 HTTP requests/minute, 60/minute per hashed trusted IP, and 600 uncached jobs/day. A job can consume more than one provider request; these are conservative application guardrails, not a provider billing meter. Same-process duplicate jobs share a pending promise. Cross-instance cache misses can race, but the global provider-job quota still applies. Vercel deployments require the database; local development without configuration uses bounded memory only. Requests blocked by rate limits are not added to the usage table to reduce write amplification. Metrics count logged requests, not all blocked traffic. No raw IPs in usage logs. Search cache keys and saved locations can still contain location information; keep access private and periodically clean expired data.
