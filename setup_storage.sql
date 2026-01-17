-- Setup Supabase Storage for Assets
-- Run this in Supabase SQL Editor

-- 1. Create storage bucket (if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('assets', 'assets', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Set up storage policies for assets bucket
-- Allow authenticated users to upload
CREATE POLICY "Users can upload assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'assets');

-- Allow public read access
CREATE POLICY "Public can view assets"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'assets');

-- Allow users to delete their own assets
CREATE POLICY "Users can delete own assets"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'assets' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 3. Add storage_path column to assets table
ALTER TABLE assets ADD COLUMN IF NOT EXISTS storage_path TEXT;

-- 4. Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_assets_storage_path ON assets(storage_path);

-- 5. Verify setup
SELECT * FROM storage.buckets WHERE id = 'assets';
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'assets' AND column_name = 'storage_path';
