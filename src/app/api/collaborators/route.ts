import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Add collaborator to campaign
export async function POST(req: NextRequest) {
    try {
        const { campaignId, userId, role } = await req.json();
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify user owns the campaign
        const { data: campaign } = await supabase
            .from('campaigns')
            .select('user_id')
            .eq('id', campaignId)
            .single();

        if (!campaign || campaign.user_id !== user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Add collaborator
        const { data, error } = await supabase
            .from('campaign_collaborators')
            .insert([{
                campaign_id: campaignId,
                user_id: userId,
                role: role || 'creator',
                can_edit: role !== 'editor'
            }])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ collaborator: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Get campaign collaborators
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const campaignId = searchParams.get('campaignId');

        if (!campaignId) {
            return NextResponse.json({ error: 'Campaign ID required' }, { status: 400 });
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data, error } = await supabase
            .from('campaign_collaborators')
            .select(`
        *,
        user:users!campaign_collaborators_user_id_fkey(id, email, full_name, role)
      `)
            .eq('campaign_id', campaignId);

        if (error) throw error;

        return NextResponse.json({ collaborators: data || [] });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
