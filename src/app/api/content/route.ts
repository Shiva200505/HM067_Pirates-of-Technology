import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Create content
export async function POST(req: NextRequest) {
    try {
        const { campaignId, title, text, platform, deadline, banner_image } = await req.json();
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        console.log('📝 Creating content:', { campaignId, title, platform, hasBanner: !!banner_image });

        const { data, error } = await supabase
            .from('content')
            .insert([{
                campaign_id: campaignId,
                user_id: user.id,
                title,
                text,
                platform,
                banner_image: banner_image || null,
                status: 'Draft',
                review_status: 'draft',
                deadline: deadline || null,
                last_edited_by: user.id,
                current_version: 1
            }])
            .select()
            .single();

        if (error) {
            console.error('❌ Error creating content:', error);
            throw error;
        }

        console.log('✅ Content created successfully:', data.id);

        // Update campaign progress automatically
        if (campaignId) {
            await updateCampaignProgress(supabase, campaignId);
        }

        return NextResponse.json({ content: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Get content by campaign
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const campaignId = searchParams.get('campaignId');
        const contentId = searchParams.get('id');

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (contentId) {
            // Get specific content
            const { data, error } = await supabase
                .from('content')
                .select(`
          *,
          campaign:campaigns(id, name, user_id),
          last_editor:users!content_last_edited_by_fkey(full_name, email)
        `)
                .eq('id', contentId)
                .single();

            if (error) throw error;
            return NextResponse.json({ content: data });
        }

        if (campaignId) {
            // Get all content for campaign
            const { data, error } = await supabase
                .from('content')
                .select(`
          *,
          last_editor:users!content_last_edited_by_fkey(full_name, email)
        `)
                .eq('campaign_id', campaignId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return NextResponse.json({ contents: data || [] });
        }

        return NextResponse.json({ error: 'Campaign ID or Content ID required' }, { status: 400 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Update content
export async function PUT(req: NextRequest) {
    try {
        const { id, title, text, platform, status, deadline, review_status, banner_image } = await req.json();
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        console.log('📝 Updating content:', { id, title, platform, hasBanner: !!banner_image });

        const updateData: any = {
            last_edited_by: user.id,
            updated_at: new Date().toISOString()
        };

        // Only update fields that are provided
        if (title !== undefined) updateData.title = title;
        if (text !== undefined) updateData.text = text;
        if (platform !== undefined) updateData.platform = platform;
        if (status !== undefined) updateData.status = status;
        if (deadline !== undefined) updateData.deadline = deadline;
        if (review_status !== undefined) updateData.review_status = review_status;
        if (banner_image !== undefined) updateData.banner_image = banner_image;

        const { data, error } = await supabase
            .from('content')
            .update(updateData)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('❌ Error updating content:', error);
            throw error;
        }

        console.log('✅ Content updated successfully');

        // Update campaign progress if status changed
        if (status && data.campaign_id) {
            await updateCampaignProgress(supabase, data.campaign_id);
        }

        return NextResponse.json({ content: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Helper function to update campaign progress
async function updateCampaignProgress(supabase: any, campaignId: string) {
    try {
        // Get all content for this campaign
        const { data: contents } = await supabase
            .from('content')
            .select('status')
            .eq('campaign_id', campaignId);

        if (!contents || contents.length === 0) {
            // No content, set progress to 0
            await supabase
                .from('campaigns')
                .update({ progress: 0, scheduled_posts: 0 })
                .eq('id', campaignId);
            return;
        }

        // Count content by status
        const total = contents.length;
        const published = contents.filter((c: any) => c.status === 'Published').length;
        const scheduled = contents.filter((c: any) => c.status === 'Scheduled').length;
        const draft = contents.filter((c: any) => c.status === 'Draft').length;

        // Calculate progress (0-100)
        // Formula: (Published * 100 + Scheduled * 50 + Draft * 25) / total
        const progress = Math.round(
            (published * 100 + scheduled * 50 + draft * 25) / total
        );

        // Update campaign
        await supabase
            .from('campaigns')
            .update({
                progress,
                scheduled_posts: scheduled,
                updated_at: new Date().toISOString()
            })
            .eq('id', campaignId);

    } catch (error) {
        console.error('Error updating campaign progress:', error);
    }
}
