-- Add banner_image column to content table if it doesn't exist
-- Run this in Supabase SQL Editor

-- Check if column exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'content' 
        AND column_name = 'banner_image'
    ) THEN
        -- Add the column
        ALTER TABLE content ADD COLUMN banner_image TEXT;
        RAISE NOTICE '✅ Added banner_image column to content table';
    ELSE
        RAISE NOTICE 'ℹ️ banner_image column already exists';
    END IF;
END $$;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'content' 
AND column_name = 'banner_image';
