-- Hardening from the Supabase security advisor:
--  * pin search_path on the helper trigger functions
--  * trigger-only functions should not be callable through the API (/rest/v1/rpc/...)
alter function public.touch_updated_at() set search_path = '';
alter function public.protect_and_touch() set search_path = '';

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.refresh_route_rating() from public, anon, authenticated;
revoke execute on function public.refresh_route_comment_count() from public, anon, authenticated;
