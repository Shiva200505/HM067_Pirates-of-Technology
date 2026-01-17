import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const userId = formData.get('userId') as string;

        if (!file || !userId) {
            return NextResponse.json({ error: 'Missing file or userId' }, { status: 400 });
        }

        const supabase = createClient();

        console.log('📤 Uploading asset:', { fileName: file.name, size: file.size, type: file.type });

        // Try Supabase Storage first
        try {
            // Create unique filename
            const fileExt = file.name.split('.').pop();
            const fileName = `${userId}/${Date.now()}.${fileExt}`;

            // Convert File to ArrayBuffer
            const arrayBuffer = await file.arrayBuffer();
            const buffer = new Uint8Array(arrayBuffer);

            // Upload to Supabase Storage
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('assets')
                .upload(fileName, buffer, {
                    contentType: file.type,
                    upsert: false
                });

            if (uploadError) {
                console.warn('⚠️ Storage upload failed, using fallback:', uploadError.message);
                throw uploadError;
            }

            console.log('✅ File uploaded to storage:', uploadData.path);

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('assets')
                .getPublicUrl(uploadData.path);

            console.log('🔗 Public URL:', publicUrl);

            // Determine asset type
            let assetType = 'document';
            if (file.type.startsWith('image/')) assetType = 'image';
            else if (file.type.startsWith('video/')) assetType = 'video';

            // Format file size
            const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
            const formattedSize = sizeInMB + ' MB';

            // Save metadata to database
            const { data: asset, error: dbError } = await supabase
                .from('assets')
                .insert([{
                    user_id: userId,
                    name: file.name,
                    type: assetType,
                    size: formattedSize,
                    url: publicUrl,
                    storage_path: uploadData.path
                }])
                .select()
                .single();

            if (dbError) {
                console.error('❌ Database error:', dbError);
                throw dbError;
            }

            console.log('✅ Asset saved to database:', asset.id);

            return NextResponse.json({
                asset,
                message: 'Asset uploaded successfully'
            });

        } catch (storageError: any) {
            // Fallback: Use placeholder with base64 for demo
            console.log('📝 Using fallback method (no storage bucket)');

            // Convert to base64 for preview (only for images)
            let previewUrl = '/placeholder-image.png';

            if (file.type.startsWith('image/')) {
                const arrayBuffer = await file.arrayBuffer();
                const base64 = Buffer.from(arrayBuffer).toString('base64');
                previewUrl = `data:${file.type};base64,${base64}`;
            }

            // Determine asset type
            let assetType = 'document';
            if (file.type.startsWith('image/')) assetType = 'image';
            else if (file.type.startsWith('video/')) assetType = 'video';

            // Format file size
            const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
            const formattedSize = sizeInMB + ' MB';

            // Save metadata to database
            const { data: asset, error: dbError } = await supabase
                .from('assets')
                .insert([{
                    user_id: userId,
                    name: file.name,
                    type: assetType,
                    size: formattedSize,
                    url: previewUrl
                }])
                .select()
                .single();

            if (dbError) {
                console.error('❌ Database error:', dbError);
                throw dbError;
            }

            console.log('✅ Asset saved to database (fallback mode):', asset.id);

            return NextResponse.json({
                asset,
                message: 'Asset uploaded successfully (demo mode - run setup_storage.sql for full functionality)',
                warning: 'Storage bucket not configured. Run setup_storage.sql to enable cloud storage.'
            });
        }
    } catch (error: any) {
        console.error('❌ Asset upload error:', error);
        return NextResponse.json({
            error: error.message,
            details: 'Make sure to run setup_storage.sql to create the storage bucket'
        }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'User ID required' }, { status: 400 });
        }

        const supabase = createClient();

        const { data, error } = await supabase
            .from('assets')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ assets: data });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
