-- Allow Al Qasimia applications from visitors without an account.
-- Guest rows have user_id = NULL; RLS "view own" (auth.uid() = user_id) never matches NULL,
-- so guests' applications stay readable only by admins / the service role.
ALTER TABLE public.applications ALTER COLUMN user_id DROP NOT NULL;
