-- Run periodically or schedule daily in Supabase Cron (if available).
delete from public.api_cache where expires_at < now();
delete from public.api_usage_logs where created_at < now()-interval '30 days';
delete from public.rate_windows where (window_start+1)*seconds < extract(epoch from now()-interval '2 days');
