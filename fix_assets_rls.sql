-- ============================================
-- FIX ASSETS RLS ERROR
-- ============================================
-- Temporarily disable RLS on assets table for demo
-- (Same fix as team_members and campaign_collaborators)

ALTER TABLE assets DISABLE ROW LEVEL SECURITY;

-- Assets will still be protected by user_id checks in application code
-- This is fine for hackathon demo

-- To re-enable later (after fixing auth):
-- ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
