'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Tag, ArrowLeft, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function CalendarPage() {
    const [scheduledPosts, setScheduledPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentDate] = useState(new Date());

    useEffect(() => {
        fetchScheduledContent();
    }, []);

    const fetchScheduledContent = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setLoading(false);
                return;
            }

            // Fetch content with scheduled dates
            const { data, error } = await supabase
                .from('content')
                .select(`
                    *,
                    campaign:campaigns(id, name)
                `)
                .eq('user_id', user.id)
                .not('scheduled_for', 'is', null)
                .order('scheduled_for', { ascending: true });

            if (error) throw error;

            setScheduledPosts(data || []);
        } catch (error) {
            console.error('Error fetching scheduled content:', error);
        } finally {
            setLoading(false);
        }
    };

    const getPlatformColor = (platform: string) => {
        const colors: Record<string, string> = {
            'Instagram': 'bg-pink-100 text-pink-700',
            'Twitter': 'bg-blue-100 text-blue-700',
            'LinkedIn': 'bg-indigo-100 text-indigo-700',
            'Facebook': 'bg-blue-100 text-blue-700',
        };
        return colors[platform] || 'bg-gray-100 text-gray-700';
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            'Scheduled': 'bg-blue-100 text-blue-700',
            'Published': 'bg-green-100 text-green-700',
            'Draft': 'bg-gray-100 text-gray-700',
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    const hasScheduledPost = (day: number) => {
        return scheduledPosts.some(post => {
            const postDate = new Date(post.scheduled_for);
            return postDate.getDate() === day &&
                postDate.getMonth() === currentDate.getMonth() &&
                postDate.getFullYear() === currentDate.getFullYear();
        });
    };

    const formatDateTime = (dateString: string) => {
        if (!dateString) return 'Not scheduled';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white sticky top-0 z-50">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Dashboard</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Content Calendar</h1>
                    <p className="text-gray-600 mt-1">Schedule and manage your social media posts</p>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {/* Calendar View */}
                <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <CalendarIcon className="w-6 h-6 text-purple-600" />
                            <h2 className="text-xl font-bold">
                                {currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                            </h2>
                        </div>
                        <Link
                            href="/ai-generate"
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            <Plus className="w-4 h-4" />
                            Create Content
                        </Link>
                    </div>

                    {/* Simple Calendar Grid */}
                    <div className="grid grid-cols-7 gap-4">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                            <div key={day} className="text-center font-semibold text-gray-700 py-2">
                                {day}
                            </div>
                        ))}
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                            <div
                                key={day}
                                className={`aspect-square border rounded-lg p-2 hover:border-purple-500 cursor-pointer transition relative ${day === currentDate.getDate() ? 'border-purple-600 bg-purple-50' : ''
                                    }`}
                            >
                                <span className="text-sm font-medium text-gray-700">{day}</span>
                                {hasScheduledPost(day) && (
                                    <div className="absolute bottom-1 left-1 right-1 h-1 bg-purple-600 rounded-full"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scheduled Posts List */}
                <div className="bg-white rounded-xl shadow-sm border">
                    <div className="p-6 border-b">
                        <h3 className="text-xl font-bold text-gray-900">
                            Upcoming Scheduled Posts ({scheduledPosts.length})
                        </h3>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                            <span className="ml-3 text-gray-600">Loading scheduled posts...</span>
                        </div>
                    ) : scheduledPosts.length === 0 ? (
                        <div className="p-12 text-center">
                            <CalendarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No scheduled posts</h3>
                            <p className="text-gray-600 mb-6">Create content and schedule it for publishing</p>
                            <Link
                                href="/ai-generate"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Generate Content
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {scheduledPosts.map((post) => (
                                <div key={post.id} className="p-6 hover:bg-gray-50 transition">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-2">
                                                {post.title || 'Untitled Content'}
                                            </h4>
                                            <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPlatformColor(post.platform)}`}>
                                                    {post.platform}
                                                </span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(post.status)}`}>
                                                    {post.status}
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{formatDateTime(post.scheduled_for)}</span>
                                                </div>
                                                {post.campaign?.name && (
                                                    <div className="flex items-center gap-1">
                                                        <Tag className="w-4 h-4" />
                                                        <span>{post.campaign.name}</span>
                                                    </div>
                                                )}
                                            </div>
                                            {post.text && (
                                                <p className="mt-2 text-sm text-gray-600 line-clamp-2">{post.text}</p>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <Link
                                                href={`/collaborate?id=${post.id}&campaignId=${post.campaign_id}`}
                                                className="px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                                            >
                                                Edit
                                            </Link>
                                        </div>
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
