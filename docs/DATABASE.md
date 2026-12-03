# PostgreSQL data model
Apply `supabase/schema.sql` in the Supabase SQL editor before configuring your environment. The `auth.users` table is managed by Supabase Auth. All user-owned tables use RLS; infrastructure tables and admin functions are service-role only.

```mermaid
erDiagram
    AUTH_USERS ||--o| PROFILES : heartbeat
    AUTH_USERS ||--o{ FAVORITES : saves
    AUTH_USERS ||--o{ SEARCH_HISTORY : searches
    AUTH_USERS ||--o{ SAVED_COMPARISONS : compares
    AUTH_USERS ||--o| ALERT_SETTINGS : configures
    AUTH_USERS ||--o{ ALERT_SUBSCRIPTIONS : subscribes
    AUTH_USERS ||--o{ NOTIFICATION_HISTORY : receives
    AUTH_USERS ||--o| ADMIN_USERS : authorizes
    API_CACHE { text key PK
      jsonb payload
      timestamptz expires_at }
    RATE_WINDOWS { text bucket PK
      int seconds PK
      bigint window_start PK
      int hits }
    API_USAGE_LOGS { bigint id PK
      text endpoint
      int status
      bool cache_hit
      text location_name
      int duration_ms
      timestamptz created_at }
```

| Table | Primary key | Purpose |
|---|---|---|
| profiles | user_id | last visible app activity |
| favorites | user_id, place_key | saved places |
| search_history | user_id, place_key | latest search by location |
| saved_comparisons | user_id, id | title + place list |
| alert_settings | user_id | in-app alert checks enabled |
| alert_subscriptions | user_id, place_key | subscribed places |
| notification_history | user_id, alert_id, place_key | deduplicated observed official alerts |
| admin_users | user_id | privileged users (operator only) |
| api_cache | key | shared TTL cache |
| rate_windows | bucket, seconds, window_start | atomic request quotas |
| api_usage_logs | id | request status/duration/cache/search analytics |

Daily maintenance: run `supabase/maintenance.sql` in SQL editor or schedule it in Supabase Cron. Deleting an Auth account cascades user-owned rows. Logs are designed for 30-day retention when the maintenance job is configured. Use two separate test users to verify isolation and admin denial before going live.
