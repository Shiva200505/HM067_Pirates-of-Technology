-- ============================================
-- TEMPORARY FIX: Disable RLS for Collaborative Tables
-- ============================================
-- This is a quick fix for the hackathon demo
-- For production, re-enable RLS and use proper server-side auth

-- Disable RLS on team_members
ALTER TABLE team_members DISABLE ROW LEVEL SECURITY;

-- Disable RLS on campaign_collaborators  
ALTER TABLE campaign_collaborators DISABLE ROW LEVEL SECURITY;

-- The tables will still work, but without row-level security
-- Data is still protected by user_id checks in the application code

-- ============================================
-- TO RE-ENABLE LATER (after fixing auth):
-- ============================================
-- ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE campaign_collaborators ENABLE ROW LEVEL SECURITY;
