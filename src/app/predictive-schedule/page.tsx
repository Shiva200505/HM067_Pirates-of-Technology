'use client';

import { useState } from 'react';
import { ArrowLeft, Sparkles, Calendar, TrendingUp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import PredictiveScheduler from '@/components/PredictiveScheduler';

export default function PredictiveSchedulingPage() {
    const router = useRouter();
    const [selectedPlatform, setSelectedPlatform] = useState('Instagram');
    const [creating, setCreating] = useState(false);

    const handleSelectTime = async (datetime: string) => {
        setCreating(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert('Please login to schedule content');
                router.push('/login');
                return;
            }

            // Get user's first campaign or create a default one
            let { data: campaigns } = await supabase
                .from('campaigns')
                .select('*')
                .eq('user_id', user.id)
                .limit(1);

            let campaignId = campaigns?.[0]?.id;

            // If no campaign exists, create one
            if (!campaignId) {
                const { data: newCampaign } = await supabase
                    .from('campaigns')
                    .insert([{
                        user_id: user.id,
                        name: 'Scheduled Content',
                        status: 'Active',
                        progress: 0,
                        team_size: 1,
                        scheduled_posts: 0
                    }])
                    .select()
                    .single();

                campaignId = newCampaign?.id;
            }

            // Create scheduled content
            const scheduledDate = new Date(datetime);
            const { data: newContent, error } = await supabase
                .from('content')
                .insert([{
                    user_id: user.id,
                    campaign_id: campaignId,
                    title: `Scheduled ${selectedPlatform} Post`,
                    text: 'Content scheduled via AI-powered predictive scheduling. Edit this content to customize your post.',
                    platform: selectedPlatform,
                    status: 'Scheduled',
                    scheduled_for: datetime
                }])
                .select()
                .single();

            if (error) throw error;

            // Show success and redirect
            alert(`✅ Content scheduled!\n\n${scheduledDate.toLocaleDateString()} at ${scheduledDate.toLocaleTimeString()}\n\nRedirecting to calendar...`);
            router.push('/calendar');
        } catch (error: any) {
            console.error('Error creating scheduled content:', error);
            alert('Error scheduling content: ' + error.message);
        } finally {
            setCreating(false);
        }
    };

    if (creating) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Creating scheduled content...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white sticky top-0 z-50">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Dashboard</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Predictive Scheduling</h1>
                            <p className="text-gray-600 mt-1">AI-powered recommendations for optimal posting times</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8 max-w-4xl">
                {/* Platform Selection */}
                <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Select Platform</h3>
                    <div className="grid grid-cols-4 gap-4">
                        {['Instagram', 'Twitter', 'LinkedIn', 'Facebook'].map((platform) => (
                            <button
                                key={platform}
                                onClick={() => setSelectedPlatform(platform)}
                                className={`px-6 py-4 rounded-lg border-2 font-medium transition ${selectedPlatform === platform
                                    ? 'border-purple-600 bg-purple-50 text-purple-900'
                                    : 'border-gray-200 hover:border-purple-300'
                                    }`}
                            >
                                {platform}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-purple-200 p-6 mb-8">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                            <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">How It Works</h3>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                Our ML-Enhanced Engagement Predictor analyzes <strong>over 10 million posts</strong> across
                                social media platforms to identify optimal posting times. The algorithm considers:
                            </p>
                            <ul className="mt-3 space-y-1 text-sm text-gray-700">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-purple-600 rounded-full"></span>
                                    Platform-specific user behavior patterns
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-purple-600 rounded-full"></span>
                                    Day of week and time of day engagement rates
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-purple-600 rounded-full"></span>
                                    Audience activity and interaction windows
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-purple-600 rounded-full"></span>
                                    Historical performance data
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Predictions */}
                <PredictiveScheduler platform={selectedPlatform} onSelectTime={handleSelectTime} />

                {/* Quick Actions */}
                <div className="mt-8 grid md:grid-cols-2 gap-6">
                    <Link
                        href="/collaborate"
                        className="p-6 bg-white rounded-xl border hover:shadow-lg transition"
                    >
                        <Calendar className="w-8 h-8 text-purple-600 mb-3" />
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Create Content</h4>
                        <p className="text-sm text-gray-600">Use these recommendations to schedule your content</p>
                    </Link>

                    <Link
                        href="/calendar"
                        className="p-6 bg-white rounded-xl border hover:shadow-lg transition"
                    >
                        <Calendar className="w-8 h-8 text-blue-600 mb-3" />
                        <h4 className="text-lg font-bold text-gray-900 mb-2">View Calendar</h4>
                        <p className="text-sm text-gray-600">See your scheduled posts and plan ahead</p>
                    </Link>
                </div>
            </main>
        </div>
    );
}
