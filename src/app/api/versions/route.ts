import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Get version history for content
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const contentId = searchParams.get('contentId');

        if (!contentId) {
            return NextResponse.json({ error: 'Content ID required' }, { status: 400 });
        }

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get all versions for this content
        const { data, error } = await supabase
            .from('content_versions')
            .select(`
                *,
                creator:users!content_versions_created_by_fkey(full_name, email)
            `)
            .eq('content_id', contentId)
            .order('version_number', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ versions: data || [] });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// Restore a specific version
export async function POST(req: NextRequest) {
    try {
        const { contentId, versionId } = await req.json();

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get the version to restore
        const { data: version, error: versionError } = await supabase
            .from('content_versions')
            .select('*')
            .eq('id', versionId)
            .single();

        if (versionError) throw versionError;

        // Update the content with the version data
        const { data, error } = await supabase
            .from('content')
            .update({
                title: version.title,
                text: version.text,
                platform: version.platform,
                last_edited_by: user.id,
                updated_at: new Date().toISOString()
            })
            .eq('id', contentId)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ content: data, message: 'Version restored successfully' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
