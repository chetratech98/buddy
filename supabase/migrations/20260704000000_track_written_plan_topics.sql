-- A plan expired by date, so any day missed (quota, failed run) lost its
-- topic. Track which topics have been written instead: a plan now lasts until
-- all of them are.
ALTER TABLE public.content_plans
  ADD COLUMN IF NOT EXISTS written_days integer[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS retired_at timestamptz;

-- Plans already past their length under the old date rule have no record of
-- what was written; retire them so their topics aren't generated twice. A
-- fixed cut-off keeps a re-run from retiring newer plans.
UPDATE public.content_plans
SET retired_at = now()
WHERE retired_at IS NULL
  AND created_at < TIMESTAMPTZ '2026-12-25' - make_interval(days => COALESCE(NULLIF(days, 0), 30));
