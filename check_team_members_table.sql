-- Fix team_members table issue
-- Run this in Supabase SQL Editor

-- Check if team_members table exists
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'team_members';

-- If it doesn't exist, the app is trying to query a non-existent table
-- The role should come from the users table instead

-- Verify users table has role column
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name = 'role';
