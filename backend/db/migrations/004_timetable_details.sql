-- Decimal migration 004: Timetable details
-- Adds a JSONB snapshot of the generated schedule to fet_timetables so the
-- generated timetable can be rendered/exported without going through the
-- solver again.

ALTER TABLE fet_timetables ADD COLUMN IF NOT EXISTS schedule jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS fet_timetables_org_schedule_idx ON fet_timetables (organization_id);
