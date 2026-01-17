-- SIMPLE VERSION: Insert test campaigns for current logged-in user
-- This will work for ANY user currently logged in

-- Step 1: Check your current user ID
-- Copy the ID from the result below
SELECT id, email, role FROM users ORDER BY created_at DESC LIMIT 5;

-- Step 2: Replace 'YOUR_USER_ID_HERE' below with your actual user ID from above
-- Then run the INSERT statements

-- REPLACE THIS WITH YOUR USER ID:
-- Example: '123e4567-e89b-12d3-a456-426614174000'

INSERT INTO campaigns (id, user_id, name, status, progress, team_size, scheduled_posts, created_at, updated_at)
VALUES
(
    gen_random_uuid(),
    'YOUR_USER_ID_HERE', -- REPLACE THIS
    'Summer Product Launch 2024',
    'Active',
    45,
    3,
    5,
    NOW() - INTERVAL '7 days',
    NOW()
),
(
    gen_random_uuid(),
    'YOUR_USER_ID_HERE', -- REPLACE THIS
    'Holiday Marketing Campaign',
    'Active',
    60,
    4,
    8,
    NOW() - INTERVAL '14 days',
    NOW()
),
(
    gen_random_uuid(),
    'YOUR_USER_ID_HERE', -- REPLACE THIS
    'New Year Wellness Campaign',
    'Draft',
    25,
    2,
    3,
    NOW() - INTERVAL '3 days',
    NOW()
);

-- Step 3: Verify campaigns were created
SELECT id, name, status, progress, user_id 
FROM campaigns 
ORDER BY created_at DESC 
LIMIT 10;
