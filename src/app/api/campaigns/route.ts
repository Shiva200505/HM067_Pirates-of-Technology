import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        console.log('🔍 Fetching campaigns for user:', userId);

        // FOR TESTING: Fetch ALL campaigns (remove user filtering)
        // This makes it easier to see if campaigns exist in the database
        const { data: allCampaigns, error: fetchError } = await supabase
            .from('campaigns')
            .select('*')
            .order('created_at', { ascending: false });

        console.log('📊 Found campaigns:', allCampaigns?.length || 0);

        if (fetchError) {
            console.error('❌ Error fetching campaigns:', fetchError);
            throw fetchError;
        }

        // Mark which campaigns belong to the user
        const campaignsWithOwnership = (allCampaigns || []).map(campaign => ({
            ...campaign,
            is_owner: campaign.user_id === userId,
            shared: campaign.user_id !== userId
        }));

        console.log('✅ Returning campaigns:', campaignsWithOwnership.length);

        return NextResponse.json({ campaigns: campaignsWithOwnership });
    } catch (error: any) {
        console.error('Campaigns API error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { user_id, name, status = 'Draft' } = body;

        if (!user_id || !name) {
            return NextResponse.json(
                { error: 'User ID and campaign name required' },
                { status: 400 }
            );
        }

        const { data, error } = await supabase
            .from('campaigns')
            .insert([
                {
                    user_id,
                    name,
                    status,
                    progress: 0,
                    team_size: 1,
                    scheduled_posts: 0,
                },
            ])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ campaign: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Campaign ID required' }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('campaigns')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ campaign: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Campaign ID required' }, { status: 400 });
        }

        const { error } = await supabase.from('campaigns').delete().eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
