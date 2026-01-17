'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NewCampaignPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        status: 'Draft' as 'Active' | 'Draft' | 'Completed',
        team_size: 1,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setError('You must be logged in to create a campaign');
                setLoading(false);
                return;
            }

            // Create campaign in database
            const { data, error: insertError } = await supabase
                .from('campaigns')
                .insert([
                    {
                        user_id: user.id,
                        name: formData.name,
                        status: formData.status,
                        team_size: formData.team_size,
                        progress: 0,
                        scheduled_posts: 0,
                    },
                ])
                .select()
                .single();

            if (insertError) throw insertError;

            // Redirect to campaigns page on success
            router.push('/campaigns');
        } catch (err: any) {
            console.error('Error creating campaign:', err);
            setError(err.message || 'Failed to create campaign');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/campaigns" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Campaigns</span>
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900">Create New Campaign</h1>
                    <p className="text-gray-600 mt-1">Fill in the details to create a new marketing campaign</p>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-xl shadow-sm border p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Campaign Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Campaign Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., Summer Sale 2026"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                    required
                                />
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                >
                                    <option value="Draft">Draft</option>
                                    <option value="Active">Active</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>

                            {/* Team Size */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Team Size
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={formData.team_size}
                                    onChange={(e) => setFormData({ ...formData, team_size: parseInt(e.target.value) || 1 })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                />
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex items-center gap-4 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5" />
                                            Create Campaign
                                        </>
                                    )}
                                </button>
                                <Link
                                    href="/campaigns"
                                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </Link>
                            </div>
                        </form>
                    </div>

                    {/* Tips */}
                    <div className="mt-6 p-6 bg-blue-50 rounded-xl border border-blue-100">
                        <h3 className="font-semibold text-blue-900 mb-2">💡 Tips for Success</h3>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Choose a clear, descriptive campaign name</li>
                            <li>• Start with "Draft" status and move to "Active" when ready</li>
                            <li>• Add team members to collaborate on content creation</li>
                            <li>• Use the AI Generator to create engaging content</li>
                        </ul>
                    </div>
                </div>
            </main>
        </div>
    );
}
