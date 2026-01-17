-- Quick check: See if ANY campaigns exist in database
SELECT 
    id,
    name,
    status,
    progress,
    user_id,
    created_at
FROM campaigns
ORDER BY created_at DESC
LIMIT 10;

-- If no results, run this to insert 3 test campaigns:
-- (This will work for ANY user - just grabs first user ID)

DO $$
DECLARE
    first_user_id UUID;
BEGIN
    -- Get first user ID
    SELECT id INTO first_user_id FROM auth.users LIMIT 1;
    
    -- Insert 3 test campaigns
    INSERT INTO campaigns (user_id, name, status, progress, team_size, scheduled_posts, created_at)
    VALUES
    (first_user_id, 'Summer Product Launch 2024', 'Active', 45, 3, 5, NOW()),
    (first_user_id, 'Holiday Marketing Campaign', 'Active', 60, 4, 8, NOW()),
    (first_user_id, 'New Year Wellness Campaign', 'Draft', 25, 2, 3, NOW());
    
    RAISE NOTICE 'Created 3 campaigns for user: %', first_user_id;
END $$;

-- Verify campaigns were created
SELECT COUNT(*) as total_campaigns FROM campaigns;
