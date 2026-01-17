-- ============================================
-- CLEAN COLLABORATIVE SCHEMA (Safe to re-run)
-- ============================================

-- Only create tables if they don't exist
CREATE TABLE IF NOT EXISTS team_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  team_owner_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  member_email TEXT NOT NULL,
  member_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('marketer', 'creator', 'editor')) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(team_owner_id, member_email)
);

CREATE TABLE IF NOT EXISTS campaign_collaborators (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('marketer', 'creator', 'editor')) NOT NULL,
  can_edit BOOLEAN DEFAULT true,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(campaign_id, user_id)
);

-- Add collaboration metadata to content table (ignore if exists)
DO $$ 
BEGIN
  ALTER TABLE content ADD COLUMN IF NOT EXISTS last_edited_by UUID REFERENCES users(id);
  ALTER TABLE content ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT false;
  ALTER TABLE content ADD COLUMN IF NOT EXISTS locked_by UUID REFERENCES users(id);
  ALTER TABLE content ADD COLUMN IF NOT EXISTS locked_at TIMESTAMP WITH TIME ZONE;
END $$;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_team_members_owner ON team_members(team_owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_email ON team_members(member_email);
CREATE INDEX IF NOT EXISTS idx_team_members_status ON team_members(status);
CREATE INDEX IF NOT EXISTS idx_collaborators_campaign ON campaign_collaborators(campaign_id);
CREATE INDEX IF NOT EXISTS idx_collaborators_user ON campaign_collaborators(user_id);
CREATE INDEX IF NOT EXISTS idx_content_locked ON content(is_locked);

-- Disable RLS (for demo - keeps it simple)
ALTER TABLE team_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_collaborators DISABLE ROW LEVEL SECURITY;

-- Drop and recreate functions to avoid conflicts
DROP FUNCTION IF EXISTS link_team_member_on_signup() CASCADE;
DROP FUNCTION IF EXISTS add_collaborator_on_accept() CASCADE;

-- Function to automatically link team member on signup
CREATE OR REPLACE FUNCTION link_team_member_on_signup()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE team_members 
  SET member_id = NEW.id, 
      status = 'accepted', 
      accepted_at = NOW()
  WHERE member_email = NEW.email 
  AND status = 'pending';
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add collaborators when invitation is accepted
CREATE OR REPLACE FUNCTION add_collaborator_on_accept()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status = 'pending' THEN
    INSERT INTO campaign_collaborators (campaign_id, user_id, role, can_edit)
    SELECT c.id, NEW.member_id, NEW.role, 
           CASE WHEN NEW.role IN ('marketer', 'creator') THEN true ELSE false END
    FROM campaigns c
    WHERE c.user_id = NEW.team_owner_id
    ON CONFLICT (campaign_id, user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate triggers
DROP TRIGGER IF EXISTS on_user_signup_link_team ON users;
DROP TRIGGER IF EXISTS on_team_accept_add_collaborator ON team_members;

-- Recreate triggers
CREATE TRIGGER on_user_signup_link_team
  AFTER INSERT ON users
  FOR EACH ROW EXECUTE FUNCTION link_team_member_on_signup();

CREATE TRIGGER on_team_accept_add_collaborator
  AFTER UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION add_collaborator_on_accept();

-- Update campaigns policies to include collaborators
DROP POLICY IF EXISTS "Users can view own and collaborated campaigns" ON campaigns;
CREATE POLICY "Users can view own and collaborated campaigns" ON campaigns
  FOR SELECT USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM campaign_collaborators 
      WHERE campaign_collaborators.campaign_id = campaigns.id 
      AND campaign_collaborators.user_id = auth.uid()
    )
  );

-- Update content policies to include collaborators
DROP POLICY IF EXISTS "Users can view own and collaborated content" ON content;
CREATE POLICY "Users can view own and collaborated content" ON content
  FOR SELECT USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM campaign_collaborators 
      WHERE campaign_collaborators.campaign_id = content.campaign_id 
      AND campaign_collaborators.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update own and collaborated content" ON content;
CREATE POLICY "Users can update own and collaborated content" ON content
  FOR UPDATE USING (
    auth.uid() = user_id 
    OR EXISTS (
      SELECT 1 FROM campaign_collaborators 
      WHERE campaign_collaborators.campaign_id = content.campaign_id 
      AND campaign_collaborators.user_id = auth.uid()
      AND campaign_collaborators.can_edit = true
    )
  );

DROP POLICY IF EXISTS "Users can create content for own and collaborated campaigns" ON content;
CREATE POLICY "Users can create content for own and collaborated campaigns" ON content
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM campaigns 
      WHERE campaigns.id = content.campaign_id 
      AND (
        campaigns.user_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM campaign_collaborators 
          WHERE campaign_collaborators.campaign_id = campaigns.id 
          AND campaign_collaborators.user_id = auth.uid()
          AND campaign_collaborators.can_edit = true
        )
      )
    )
  );
