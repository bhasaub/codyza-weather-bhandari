# Acceptance checks
Automated: `npm test`, `npm run typecheck`, `npm run build`, `npm audit`. GitHub Actions runs tests and production build. Unit tests cover coordinate parsing, weather conditions, forecast indexing, history date validation, chart gaps, weather themes and CSV parsing. Tests use small artificial inputs to exercise pure logic, never as live website weather.

Manual / integration checks before submission:
- Search a city, country, airport IATA/ICAO code, ZIP/postal code and coordinates. Check ambiguous city names, invalid input and no results. Airport/country data import must have succeeded.
- Current location (allowed and denied), timezone, forecasts, AQI, unit switch, sun times, pressure, map location selection and date-line wrapping.
- Charts preserve missing values; comparison up to 4 cities; save/open/delete comparison with authenticated user.
- Past radar frames and attribution; missing tile and API failure display; official US alerts and unsupported locations clearly distinguished; optional external provider if configured.
- Historical dates with/without data; offline and reconnect; refresh weather, check old reading is labelled if failed.
- Two test users: favorites/searches/settings/comparisons survive logout/reload and are isolated. Guest data stays local (not automatically migrated). Verify email signup and password recovery.
- Subscribe to alerts, enable checks on account page, verify notification history when a real alert is present. No test alert should be presented as a real warning.
- Admin: logged-out and standard user cannot read usage tables or `/api/admin`; admin can see real aggregates. Check rate limiting (locally; avoid hammering upstream providers), cache hit after repeated identical request, health response, logs and retention.
- Review deployed production URL in incognito, mobile layout, console, production logs, and source repo for no secrets. Verify provider terms and quota. Do not submit before these checks pass.
