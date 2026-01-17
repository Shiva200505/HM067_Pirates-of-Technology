import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Share campaign with team member
export async function POST(req: NextRequest) {
    try {
        const { campaignId, userId, permission = 'edit' } = await req.json();

        if (!campaignId || !userId) {
            return NextResponse.json(
                { error: 'Campaign ID and User ID required' },
                { status: 400 }
            );
        }

        // Check if already shared
        const { data: existing } = await supabase
            .from('campaign_collaborators')
            .select('*')
            .eq('campaign_id', campaignId)
            .eq('user_id', userId)
            .single();

        if (existing) {
            return NextResponse.json({ error: 'Already shared with this user' }, { status: 400 });
        }

        // Share campaign
        const { data, error } = await supabase
            .from('campaign_collaborators')
            .insert([{
                campaign_id: campaignId,
                user_id: userId,
                permission
            }])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, collaboration: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Auto-share all campaigns with team members
export async function PATCH(req: NextRequest) {
    try {
        const { ownerId } = await req.json();

        if (!ownerId) {
            return NextResponse.json({ error: 'Owner ID required' }, { status: 400 });
        }

        // Get all accepted team members
        const { data: teamMembers } = await supabase
            .from('team_members')
            .select('member_id')
            .eq('team_owner_id', ownerId)
            .eq('status', 'accepted')
            .not('member_id', 'is', null);

        if (!teamMembers || teamMembers.length === 0) {
            return NextResponse.json({ message: 'No team members to share with' });
        }

        // Get all campaigns owned by this user
        const { data: campaigns } = await supabase
            .from('campaigns')
            .select('id')
            .eq('user_id', ownerId);

        if (!campaigns || campaigns.length === 0) {
            return NextResponse.json({ message: 'No campaigns to share' });
        }

        // Share each campaign with each team member
        const shares = [];
        for (const campaign of campaigns) {
            for (const member of teamMembers) {
                // Check if already shared
                const { data: existing } = await supabase
                    .from('campaign_collaborators')
                    .select('id')
                    .eq('campaign_id', campaign.id)
                    .eq('user_id', member.member_id)
                    .single();

                if (!existing) {
                    shares.push({
                        campaign_id: campaign.id,
                        user_id: member.member_id,
                        permission: 'edit'
                    });
                }
            }
        }

        if (shares.length > 0) {
            const { error } = await supabase
                .from('campaign_collaborators')
                .insert(shares);

            if (error) throw error;
        }

        return NextResponse.json({
            success: true,
            shared: shares.length,
            message: `Shared ${campaigns.length} campaigns with ${teamMembers.length} team members`
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
