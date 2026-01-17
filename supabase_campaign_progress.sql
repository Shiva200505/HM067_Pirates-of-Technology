-- Add function to automatically update campaign progress and stats
-- This will be called whenever content is created, updated, or deleted

CREATE OR REPLACE FUNCTION update_campaign_stats()
RETURNS TRIGGER AS $$
DECLARE
    campaign_record RECORD;
    total_content INT;
    published_content INT;
    scheduled_content INT;
    draft_content INT;
    calculated_progress INT;
BEGIN
    -- Get the campaign_id from the content record
    IF TG_OP = 'DELETE' THEN
        campaign_record := OLD;
    ELSE
        campaign_record := NEW;
    END IF;

    -- Count content by status for this campaign
    SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'Published') as published,
        COUNT(*) FILTER (WHERE status = 'Scheduled') as scheduled,
        COUNT(*) FILTER (WHERE status = 'Draft') as draft
    INTO total_content, published_content, scheduled_content, draft_content
    FROM content
    WHERE campaign_id = campaign_record.campaign_id;

    -- Calculate progress (0-100)
    -- Formula: (Published * 100 + Scheduled * 50 + Draft * 25) / total
    IF total_content > 0 THEN
        calculated_progress := ROUND(
            (published_content * 100.0 + scheduled_content * 50.0 + draft_content * 25.0) / total_content
        );
    ELSE
        calculated_progress := 0;
    END IF;

    -- Update campaign with new stats
    UPDATE campaigns
    SET 
        progress = calculated_progress,
        scheduled_posts = scheduled_content,
        updated_at = NOW()
    WHERE id = campaign_record.campaign_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for INSERT
DROP TRIGGER IF EXISTS content_insert_update_campaign ON content;
CREATE TRIGGER content_insert_update_campaign
    AFTER INSERT ON content
    FOR EACH ROW
    EXECUTE FUNCTION update_campaign_stats();

-- Create trigger for UPDATE
DROP TRIGGER IF EXISTS content_update_update_campaign ON content;
CREATE TRIGGER content_update_update_campaign
    AFTER UPDATE ON content
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status OR OLD.campaign_id IS DISTINCT FROM NEW.campaign_id)
    EXECUTE FUNCTION update_campaign_stats();

-- Create trigger for DELETE
DROP TRIGGER IF EXISTS content_delete_update_campaign ON content;
CREATE TRIGGER content_delete_update_campaign
    AFTER DELETE ON content
    FOR EACH ROW
    EXECUTE FUNCTION update_campaign_stats();

-- Add comment
COMMENT ON FUNCTION update_campaign_stats() IS 'Automatically updates campaign progress and scheduled_posts count based on content status';

-- Recalculate progress for all existing campaigns
DO $$
DECLARE
    camp RECORD;
    total_content INT;
    published_content INT;
    scheduled_content INT;
    draft_content INT;
    calculated_progress INT;
BEGIN
    FOR camp IN SELECT id FROM campaigns LOOP
        -- Count content by status
        SELECT 
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'Published') as published,
            COUNT(*) FILTER (WHERE status = 'Scheduled') as scheduled,
            COUNT(*) FILTER (WHERE status = 'Draft') as draft
        INTO total_content, published_content, scheduled_content, draft_content
        FROM content
        WHERE campaign_id = camp.id;

        -- Calculate progress
        IF total_content > 0 THEN
            calculated_progress := ROUND(
                (published_content * 100.0 + scheduled_content * 50.0 + draft_content * 25.0) / total_content
            );
        ELSE
            calculated_progress := 0;
        END IF;

        -- Update campaign
        UPDATE campaigns
        SET 
            progress = calculated_progress,
            scheduled_posts = scheduled_content
        WHERE id = camp.id;
    END LOOP;
END $$;
