'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Users, Calendar, TrendingUp, Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function CampaignDetailPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [campaign, setCampaign] = useState<any>(null);
    const [content, setContent] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCampaignDetails();
    }, [params.id]);

    const fetchCampaignDetails = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push('/login');
                return;
            }

            // Fetch campaign
            const { data: campaignData, error: campaignError } = await supabase
                .from('campaigns')
                .select('*')
                .eq('id', params.id)
                .eq('user_id', user.id)
                .single();

            if (campaignError) throw campaignError;
            setCampaign(campaignData);

            console.log('📥 Fetching campaign:', params.id);

            // Fetch content for this campaign
            const { data: contentData, error: contentError } = await supabase
                .from('content')
                .select('*')
                .eq('campaign_id', params.id)
                .order('created_at', { ascending: false });

            if (contentError) {
                console.error('❌ Content fetch error:', contentError);
                throw contentError;
            }

            console.log('📦 Content fetched:', contentData?.length || 0, 'items');
            console.log('📝 Content data:', contentData);
            setContent(contentData || []);

        } catch (err: any) {
            console.error('Error fetching campaign:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this campaign?')) return;

        try {
            const { error } = await supabase
                .from('campaigns')
                .delete()
                .eq('id', params.id);

            if (error) throw error;
            router.push('/campaigns');
        } catch (err: any) {
            alert('Error deleting campaign: ' + err.message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
        );
    }

    if (error || !campaign) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Campaign not found</h2>
                    <p className="text-gray-600 mb-4">{error || 'This campaign does not exist'}</p>
                    <Link href="/campaigns" className="text-purple-600 hover:underline">
                        ← Back to Campaigns
                    </Link>
                </div>
            </div>
        );
    }

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            'Active': 'bg-green-100 text-green-700',
            'Draft': 'bg-yellow-100 text-yellow-700',
            'Completed': 'bg-blue-100 text-blue-700',
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white sticky top-0 z-50">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/campaigns" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-3">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Campaigns</span>
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
                            <div className="flex items-center gap-3 mt-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                                    {campaign.status}
                                </span>
                                <span className="text-sm text-gray-600">
                                    Created {new Date(campaign.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleDelete}
                                className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition"
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Progress</span>
                            <TrendingUp className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{campaign.progress}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                            <div
                                className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${campaign.progress}%` }}
                            ></div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Team Size</span>
                            <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{campaign.team_size}</div>
                        <div className="text-sm text-blue-600 mt-1">Members</div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Content Pieces</span>
                            <Edit className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{content.length}</div>
                        <div className="text-sm text-green-600 mt-1">Created</div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Scheduled</span>
                            <Calendar className="w-5 h-5 text-orange-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{campaign.scheduled_posts}</div>
                        <div className="text-sm text-orange-600 mt-1">Posts</div>
                    </div>
                </div>

                {/* Content List */}
                <div className="bg-white rounded-xl shadow-sm border">
                    <div className="p-6 border-b flex items-center justify-between">
                        <h3 className="text-xl font-bold text-gray-900">Campaign Content</h3>
                        <Link
                            href={`/collaborate?campaignId=${campaign.id}`}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            <Plus className="w-4 h-4" />
                            Create Content
                        </Link>
                    </div>

                    {content.length === 0 ? (
                        <div className="p-12 text-center">
                            <Edit className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No content yet</h3>
                            <p className="text-gray-600 mb-6">Start creating content for this campaign</p>
                            <Link
                                href={`/collaborate?campaignId=${campaign.id}`}
                                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Create First Content
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {content.map((item) => (
                                <div key={item.id} className="p-6 hover:bg-gray-50 transition">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-2">
                                                {item.title || 'Untitled Content'}
                                            </h4>
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                                    {item.platform}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${item.status === 'Published' ? 'bg-green-100 text-green-700' :
                                                    item.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {item.status}
                                                </span>
                                            </div>
                                            {item.text && (
                                                <p className="text-sm text-gray-600 line-clamp-2">{item.text}</p>
                                            )}
                                        </div>
                                        <Link
                                            href={`/collaborate?id=${item.id}&campaignId=${campaign.id}`}
                                            className="px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                                        >
                                            Edit
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
