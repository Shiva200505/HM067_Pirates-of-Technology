-- PS007 Compliance: Database Schema Updates
-- Add missing features: Versioning, Review/Approval, Deadlines

-- 1. Create content_versions table for version history
CREATE TABLE IF NOT EXISTS content_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    title TEXT,
    text TEXT,
    platform TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    change_description TEXT
);

-- 2. Update content table with new fields
ALTER TABLE content 
ADD COLUMN IF NOT EXISTS deadline TIMESTAMP,
ADD COLUMN IF NOT EXISTS review_status TEXT DEFAULT 'draft',
ADD COLUMN IF NOT EXISTS reviewer_id UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS review_notes TEXT,
ADD COLUMN IF NOT EXISTS current_version INT DEFAULT 1;

-- 3. Create index for faster version queries
CREATE INDEX IF NOT EXISTS idx_content_versions_content_id ON content_versions(content_id);
CREATE INDEX IF NOT EXISTS idx_content_deadline ON content(deadline);
CREATE INDEX IF NOT EXISTS idx_content_review_status ON content(review_status);

-- 4. Enable RLS on content_versions
ALTER TABLE content_versions ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for content_versions
CREATE POLICY "Users can view versions of their content"
    ON content_versions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM content
            WHERE content.id = content_versions.content_id
            AND content.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create versions of their content"
    ON content_versions FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM content
            WHERE content.id = content_versions.content_id
            AND content.user_id = auth.uid()
        )
    );

-- 6. Function to auto-create version on content update
CREATE OR REPLACE FUNCTION create_content_version()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create version if text or title changed
    IF (OLD.text IS DISTINCT FROM NEW.text) OR (OLD.title IS DISTINCT FROM NEW.title) THEN
        INSERT INTO content_versions (
            content_id,
            version_number,
            title,
            text,
            platform,
            created_by,
            change_description
        ) VALUES (
            NEW.id,
            NEW.current_version,
            OLD.title,
            OLD.text,
            OLD.platform,
            NEW.user_id,
            'Auto-saved version'
        );
        
        -- Increment version number
        NEW.current_version := NEW.current_version + 1;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Create trigger for auto-versioning
DROP TRIGGER IF EXISTS content_version_trigger ON content;
CREATE TRIGGER content_version_trigger
    BEFORE UPDATE ON content
    FOR EACH ROW
    EXECUTE FUNCTION create_content_version();

-- 8. Comments for documentation
COMMENT ON TABLE content_versions IS 'Stores version history of content for revision tracking';
COMMENT ON COLUMN content.deadline IS 'Deadline for content completion';
COMMENT ON COLUMN content.review_status IS 'Review workflow status: draft, in_review, approved, rejected';
COMMENT ON COLUMN content.reviewer_id IS 'User who reviewed the content';
COMMENT ON COLUMN content.reviewed_at IS 'Timestamp when content was reviewed';
COMMENT ON COLUMN content.review_notes IS 'Notes from the reviewer';
COMMENT ON COLUMN content.current_version IS 'Current version number of the content';
