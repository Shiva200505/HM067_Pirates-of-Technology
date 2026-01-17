import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Submit content for review
export async function POST(req: NextRequest) {
    try {
        const { contentId, action, reviewNotes } = await req.json();

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let updateData: any = {};

        if (action === 'submit') {
            // Submit for review
            updateData = {
                review_status: 'in_review',
                updated_at: new Date().toISOString()
            };
        } else if (action === 'approve') {
            // Approve content
            updateData = {
                review_status: 'approved',
                reviewer_id: user.id,
                reviewed_at: new Date().toISOString(),
                review_notes: reviewNotes || 'Approved',
                status: 'Scheduled' // Auto-schedule approved content
            };
        } else if (action === 'reject') {
            // Reject content
            updateData = {
                review_status: 'rejected',
                reviewer_id: user.id,
                reviewed_at: new Date().toISOString(),
                review_notes: reviewNotes || 'Needs revision'
            };
        } else if (action === 'reset') {
            // Reset to draft
            updateData = {
                review_status: 'draft',
                reviewer_id: null,
                reviewed_at: null,
                review_notes: null
            };
        } else {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('content')
            .update(updateData)
            .eq('id', contentId)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ content: data, message: `Content ${action}ed successfully` });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Get pending reviews for editor
export async function GET(req: NextRequest) {
    try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get all content pending review
        const { data, error } = await supabase
            .from('content')
            .select(`
                *,
                campaign:campaigns(id, name),
                creator:users!content_user_id_fkey(full_name, email)
            `)
            .eq('review_status', 'in_review')
            .order('updated_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ pendingReviews: data || [] });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
