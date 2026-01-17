import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Campaign {
    id: string;
    user_id: string;
    name: string;
    status: 'Active' | 'Draft' | 'Completed';
    progress: number;
    team_size: number;
    scheduled_posts: number;
    created_at: string;
    updated_at: string;
}

export interface Asset {
    id: string;
    user_id: string;
    name: string;
    type: 'image' | 'video' | 'document';
    size: string;
    url: string;
    created_at: string;
}

export interface Content {
    id: string;
    campaign_id: string;
    user_id: string;
    title: string;
    text: string;
    platform: 'Instagram' | 'Twitter' | 'LinkedIn' | 'Facebook';
    scheduled_for: string | null;
    status: 'Draft' | 'Scheduled' | 'Published';
    created_at: string;
}

export interface User {
    id: string;
    email: string;
    full_name: string | null;
    role: 'marketer' | 'creator' | 'editor';
    created_at: string;
}
