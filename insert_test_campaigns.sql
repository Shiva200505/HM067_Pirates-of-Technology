-- Insert Test Campaigns and Content for Demo/Testing
-- Run this in Supabase SQL Editor

-- First, get a user ID to assign campaigns to
-- Replace 'YOUR_USER_ID' with an actual user ID from your auth.users table
-- You can find this by running: SELECT id, email FROM auth.users LIMIT 5;

-- For this script, we'll use a variable approach
DO $$
DECLARE
    marketer_id UUID;
    creator_id UUID;
    editor_id UUID;
    campaign1_id UUID;
    campaign2_id UUID;
    campaign3_id UUID;
BEGIN
    -- Get user IDs by role (or create if needed)
    SELECT id INTO marketer_id FROM users WHERE role = 'marketer' LIMIT 1;
    SELECT id INTO creator_id FROM users WHERE role = 'creator' LIMIT 1;
    SELECT id INTO editor_id FROM users WHERE role = 'editor' LIMIT 1;

    -- If no users found, use the first available user
    IF marketer_id IS NULL THEN
        SELECT id INTO marketer_id FROM auth.users LIMIT 1;
    END IF;

    -- Insert Campaign 1: Summer Product Launch
    INSERT INTO campaigns (user_id, name, status, progress, team_size, scheduled_posts, created_at)
    VALUES (
        marketer_id,
        'Summer Product Launch 2024',
        'Active',
        45,
        3,
        5,
        NOW() - INTERVAL '7 days'
    )
    RETURNING id INTO campaign1_id;

    -- Insert content for Campaign 1
    INSERT INTO content (campaign_id, user_id, title, text, platform, status, review_status, deadline, created_at)
    VALUES
    (
        campaign1_id,
        marketer_id,
        'Introducing Our New Eco-Friendly Water Bottle',
        'Discover our revolutionary eco-friendly water bottle! 🌿💧

Made from 100% recycled materials, this bottle keeps your drinks cold for 24 hours and hot for 12 hours. Perfect for your summer adventures!

✨ Features:
• BPA-free and toxin-free
• Leak-proof design
• Available in 5 vibrant colors
• Dishwasher safe

Join the sustainability movement today! 🌍

#EcoFriendly #SustainableLiving #SummerEssentials #HydrationGoals #ZeroWaste',
        'Instagram',
        'Draft',
        'pending_review',
        NOW() + INTERVAL '3 days',
        NOW() - INTERVAL '2 days'
    ),
    (
        campaign1_id,
        marketer_id,
        'Summer Sale Announcement',
        '🔥 SUMMER SALE ALERT! 🔥

Get 30% OFF on all eco-friendly products this week only!

Shop now and make a difference for our planet. Limited time offer!

Link in bio 👆

#SummerSale #EcoProducts #SustainableChoices #ShopNow',
        'Instagram',
        'Scheduled',
        'approved',
        NOW() + INTERVAL '1 day',
        NOW() - INTERVAL '1 day'
    ),
    (
        campaign1_id,
        marketer_id,
        'Customer Testimonial Feature',
        'Meet Sarah! 💚

"I''ve been using this water bottle for 3 months and it''s amazing! Keeps my water ice-cold all day, and I love that it''s helping the environment."

Thank you for being part of our eco-warrior community! 🌍

Share your story in the comments below! 👇

#CustomerLove #EcoWarrior #Testimonial #SustainableLife',
        'Instagram',
        'Draft',
        'draft',
        NOW() + INTERVAL '5 days',
        NOW() - INTERVAL '1 day'
    );

    -- Insert Campaign 2: Holiday Marketing Campaign
    INSERT INTO campaigns (user_id, name, status, progress, team_size, scheduled_posts, created_at)
    VALUES (
        marketer_id,
        'Holiday Marketing Campaign',
        'Active',
        60,
        4,
        8,
        NOW() - INTERVAL '14 days'
    )
    RETURNING id INTO campaign2_id;

    -- Insert content for Campaign 2
    INSERT INTO content (campaign_id, user_id, title, text, platform, status, review_status, deadline, created_at)
    VALUES
    (
        campaign2_id,
        marketer_id,
        'Holiday Gift Guide 2024',
        'Looking for the perfect eco-friendly gifts? 🎁

Our Holiday Gift Guide is here! From reusable water bottles to sustainable home goods, we''ve got something for everyone on your list.

🎄 Top Picks:
1. Eco Water Bottle Set - $49
2. Bamboo Kitchen Set - $39
3. Organic Cotton Tote - $25
4. Plant-Based Candles - $18

Shop the full collection now! Free shipping on orders over $50.

#HolidayGifts #SustainableGifts #EcoFriendly #GiftGuide #HolidayShopping',
        'Facebook',
        'Published',
        'approved',
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '5 days'
    ),
    (
        campaign2_id,
        marketer_id,
        'LinkedIn: Sustainability in Business',
        'How we''re making a difference in 2024 🌍

At EcoLife, sustainability isn''t just a buzzword—it''s our mission. This year, we''ve:

✅ Diverted 50,000 plastic bottles from landfills
✅ Partnered with 10 environmental organizations
✅ Planted 5,000 trees through our reforestation program
✅ Achieved carbon-neutral shipping

Join us in creating a more sustainable future. Every purchase makes an impact.

#Sustainability #CorporateResponsibility #ESG #GreenBusiness #Impact',
        'LinkedIn',
        'Draft',
        'pending_review',
        NOW() + INTERVAL '2 days',
        NOW() - INTERVAL '3 days'
    );

    -- Insert Campaign 3: New Year Wellness Campaign
    INSERT INTO campaigns (user_id, name, status, progress, team_size, scheduled_posts, created_at)
    VALUES (
        marketer_id,
        'New Year Wellness Campaign',
        'Draft',
        25,
        2,
        3,
        NOW() - INTERVAL '3 days'
    )
    RETURNING id INTO campaign3_id;

    -- Insert content for Campaign 3
    INSERT INTO content (campaign_id, user_id, title, text, platform, status, review_status, deadline, created_at)
    VALUES
    (
        campaign3_id,
        marketer_id,
        'New Year, New Habits',
        'Start 2024 with sustainable wellness goals! 💪🌱

Staying hydrated is the first step to a healthier you. Our eco-friendly water bottles make it easy to:

🌟 Track your daily water intake
🌟 Reduce single-use plastic
🌟 Stay motivated with inspiring designs

What''s your #1 wellness goal for 2024? Share below! 👇

#NewYearNewYou #WellnessGoals #HealthyHabits #Hydration #SustainableLiving',
        'Twitter',
        'Draft',
        'draft',
        NOW() + INTERVAL '7 days',
        NOW() - INTERVAL '1 day'
    );

    RAISE NOTICE 'Successfully created 3 campaigns with sample content!';
    RAISE NOTICE 'Campaign 1 ID: %', campaign1_id;
    RAISE NOTICE 'Campaign 2 ID: %', campaign2_id;
    RAISE NOTICE 'Campaign 3 ID: %', campaign3_id;

END $$;

-- Verify the data was inserted
SELECT 
    c.name as campaign_name,
    c.status,
    c.progress,
    COUNT(co.id) as content_count
FROM campaigns c
LEFT JOIN content co ON c.id = co.campaign_id
GROUP BY c.id, c.name, c.status, c.progress
ORDER BY c.created_at DESC;
