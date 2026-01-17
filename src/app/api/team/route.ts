import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Invite team member
export async function POST(req: NextRequest) {
    try {
        const { email, role, userId } = await req.json();

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        // Check if invitation already exists
        const { data: existing } = await supabase
            .from('team_members')
            .select('*')
            .eq('team_owner_id', userId)
            .eq('member_email', email)
            .single();

        if (existing) {
            return NextResponse.json({ error: 'User already invited' }, { status: 400 });
        }

        // Create invitation
        const { data, error } = await supabase
            .from('team_members')
            .insert([{
                team_owner_id: userId,
                member_email: email,
                role: role || 'creator',
                status: 'pending'
            }])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ invitation: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Get team members
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        // Get team members where user is owner
        const { data, error } = await supabase
            .from('team_members')
            .select(`
        *,
        member:users!team_members_member_id_fkey(id, email, full_name, role)
      `)
            .eq('team_owner_id', userId)
            .order('invited_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ team_members: data || [] });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Delete team member
export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const memberId = searchParams.get('id');
        const userId = searchParams.get('userId');

        if (!memberId || !userId) {
            return NextResponse.json({ error: 'Member ID and User ID required' }, { status: 400 });
        }

        const { error } = await supabase
            .from('team_members')
            .delete()
            .eq('id', memberId)
            .eq('team_owner_id', userId);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Accept team invitation
export async function PATCH(req: NextRequest) {
    try {
        const { invitationId, userId } = await req.json();

        if (!invitationId || !userId) {
            return NextResponse.json({ error: 'Invitation ID and User ID required' }, { status: 400 });
        }

        // Update invitation status to accepted and link to user
        const { data, error } = await supabase
            .from('team_members')
            .update({
                status: 'accepted',
                member_id: userId,
                accepted_at: new Date().toISOString()
            })
            .eq('id', invitationId)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, invitation: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

