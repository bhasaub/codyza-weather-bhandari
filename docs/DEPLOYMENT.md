# Setup and deployment (no payment required for eligible demo use)
## 1. Run locally
Use Node.js 24 LTS (the existing Node 26 installation can also be tried). Install the dependencies and import the public location dataset:

```sh
npm install @supabase/supabase-js @supabase/ssr server-only
npm run import:locations
npm test
npm run build
npm audit
npm run dev
```

Do not use `npm audit fix --force` blindly. If dependencies or live services fail, resolve those before deployment. Local guest mode works before the database is configured. The imported dataset is necessary for airport/country search; do not deploy with the empty placeholder. `npm run import:locations` requires internet. Verify DFW, LHR, Japan, city names, postal codes and coordinate queries.

## 2. Configure Supabase
1. Create a free project at https://supabase.com/dashboard. Save the database password securely; it is not needed in the frontend.
2. Open SQL Editor > New query, paste the full `supabase/schema.sql`, and Run. If SQL reports an error, stop and fix it; do not assume migration success.
3. In project settings / Connect, copy the project URL and the publishable (or legacy anon) key. Obtain the private service_role key separately. Never put the private key in public variables or GitHub.
4. In your local project copy `.env.example` to `.env.local`. Add values for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Generate a private `RATE_LIMIT_SECRET` with `openssl rand -hex 32`, paste its output into `.env.local` (never send it to a chat). Keep `REQUIRE_DATABASE=true` for deployment. Optional provider keys can remain blank.
5. Under Authentication > URL Configuration, set the local Site URL `http://localhost:3000` while testing, and add redirect URLs `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?next=/reset-password`. For deployment add exact HTTPS equivalents and change Site URL to the production URL.
6. Supabase default email delivery is limited to authorized team addresses. For public signup confirmation and password recovery, configure your own SMTP provider under Authentication > SMTP Settings (free tiers may be available; verify limits and sender/domain requirements). For local testing use your team email. Do not disable verification just to claim recovery works. Reset in the same browser where requested (PKCE).
7. Restart `npm run dev`. Sign up, confirm email, log in, save a location, compare cities, subscribe to alerts, log out and back in. Verify persistence. Test password reset with an actual email. Test with a second account to ensure it cannot see your data.
8. To grant admin to your own account, find your User UID under Authentication > Users, then run SQL `insert into public.admin_users(user_id) values ('YOUR-USER-UUID') on conflict do nothing;`. Do not grant admin to reviewer/test accounts. Visit `/admin` and verify API logs appear after searches. In another account verify `/api/admin` returns 403.
9. Configure a daily job using `supabase/maintenance.sql` or run it manually regularly to preserve free-tier storage.

## 3. Publish via VS Code
Review Source Control (no `.env.local`, keys, `node_modules`, `.next`, backups). Include `data/locations.json` after import, package-lock.json and schema/docs. Commit and Sync Changes. Check the online repository. Keep it private until ready; share with reviewers through an approved mechanism.

## 4. Deploy to Vercel
1. Verify the project qualifies for Vercel Hobby and provider non-commercial terms. If this is commercial/organizational production use, get approval or use suitable licensed hosting/provider plans instead. Do not accept paid upgrades without your approval.
2. Go to https://vercel.com/new, sign in with GitHub and import `codyza-weather-bhandari`. Choose the Next.js framework; use the project root, Node 24 LTS where available. Do not use static export: this app has server routes and authentication.
3. Under Environment Variables, enter the same configured values from `.env.local` (private variables are only entered in Vercel, not committed). Set `REQUIRE_DATABASE=true`. Deploy. Copy the assigned HTTPS URL and configure the Supabase redirect URLs as described above.
4. Smoke-test the deployed weather, map, history, radar, search, auth, persistence and admin pages. Check browser network/console, server logs, and GitHub Actions. Check `npm audit`; fix real issues. Verify recovery email and that ordinary users cannot access admin data. Ensure logo asset loads.
5. Add the real live URL to README and verify it from a private/incognito browser. Make the repository available to Codyza according to their requirements. Provide a regular test account separately if requested; never publish its password, admin credentials or API keys in README.

## 5. Limitations / costs
- Open-Meteo free hosted endpoints are for non-commercial use; API quotas and weighted calls apply. For commercial use configure properly licensed endpoints (optional OPEN_METEO_API_KEY; confirm all customer endpoint entitlements, including geocoding) or a licensed/self-hosted provider. This patch does not include a commercial license.
- RainViewer past radar is limited coverage/zoom and subject to its usage terms. No simulated data. OSM tiles are subject to https://operations.osmfoundation.org/policies/tiles/; use another compliant tile service for heavy traffic.
- The default official alert provider is US NWS only. Optional WEATHERAPI_KEY enables another provider if the chosen plan includes alerts; worldwide coverage still varies. No warning is fabricated. For required worldwide alert coverage, confirm a suitable provider and plan.
- Notification preferences, subscriptions, and history are persistent. In-app checks run only while the account page is open and visible; no background email/push/scheduled alert delivery is implemented. If required, add a secured scheduled job and delivery service.
- The included API tests are unit tests only. Full Next.js compilation, real provider responses, SQL migration, account isolation, email and live hosting require verification in the target environment. A production URL has not been created by this patch.

## References
- https://open-meteo.com/en/docs
- https://open-meteo.com/en/docs/historical-weather-api
- https://open-meteo.com/en/docs/geocoding-api
- https://www.rainviewer.com/api.html
- https://www.weather.gov/documentation/services-web-api
- https://www.weatherapi.com/docs/
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- https://vercel.com/docs/plans/hobby
