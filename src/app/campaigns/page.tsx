'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Filter, TrendingUp, Users, Calendar, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function CampaignsPage() {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [filteredCampaigns, setFilteredCampaigns] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [userRole, setUserRole] = useState<string>('marketer');

    useEffect(() => {
        fetchCampaigns();
    }, []);

    useEffect(() => {
        filterCampaigns();
    }, [campaigns, searchQuery, statusFilter]);

    const fetchCampaigns = async () => {
        try {
            console.log('🔍 Fetching campaigns...');
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                console.error('❌ No user found');
                setError('Please login to view campaigns');
                setLoading(false);
                return;
            }

            console.log('✅ User:', user.email, 'ID:', user.id);

            // Use API endpoint which fetches both owned and shared campaigns
            const apiUrl = `/api/campaigns?userId=${user.id}`;
            console.log('📡 Calling API:', apiUrl);

            const response = await fetch(apiUrl);
            console.log('📥 API Response status:', response.status);

            const result = await response.json();
            console.log('📦 API Result:', result);

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch campaigns');
            }

            // Detect user role
            const { data: teamMember } = await supabase
                .from('team_members')
                .select('role')
                .eq('member_id', user.id)
                .eq('status', 'accepted')
                .single();

            if (teamMember?.role) {
                setUserRole(teamMember.role.toLowerCase());
                console.log('👤 User role:', teamMember.role);
            }

            console.log('🎯 Setting campaigns:', result.campaigns?.length || 0, 'campaigns');
            setCampaigns(result.campaigns || []);
            setFilteredCampaigns(result.campaigns || []);

            // Detect user role
            const { data: userProfile } = await supabase
                .from('users')
                .select('role')
                .eq('id', user.id)
                .single();

            if (userProfile?.role) {
                setUserRole(userProfile.role.toLowerCase());
                console.log('👤 User role:', userProfile.role);
            }

            setLoading(false);
        } catch (err: any) {
            console.error('💥 Error fetching campaigns:', err);
            setError(err.message);
            setLoading(false); // Ensure loading is set to false even on error
        }
    };

    const filterCampaigns = () => {
        let filtered = [...campaigns];

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(campaign =>
                campaign.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== 'All') {
            filtered = filtered.filter(campaign => campaign.status === statusFilter);
        }

        setFilteredCampaigns(filtered);
    };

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
                    <div className="flex items-center justify-between">
                        <div>
                            <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                                <ArrowLeft className="w-4 h-4" />
                                <span className="text-sm">Back to Dashboard</span>
                            </Link>
                            <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
                            <p className="text-gray-600 mt-1">
                                {userRole === 'creator' ? 'View and edit shared campaigns' :
                                    userRole === 'editor' ? 'Review and manage campaign content' :
                                        'Manage all your marketing campaigns'}
                            </p>
                        </div>
                        {/* Only show New Campaign button for marketers */}
                        {userRole === 'marketer' && (
                            <Link
                                href="/campaigns/new"
                                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-md"
                            >
                                <Plus className="w-5 h-5" />
                                New Campaign
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search campaigns..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200 focus:border-purple-500 outline-none"
                        />
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => setShowFilterMenu(!showFilterMenu)}
                            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
                        >
                            <Filter className="w-5 h-5 text-gray-600" />
                            <span className="text-gray-700">Filter: {statusFilter}</span>
                        </button>

                        {showFilterMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-10">
                                {['All', 'Active', 'Draft', 'Completed'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => {
                                            setStatusFilter(status);
                                            setShowFilterMenu(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 hover:bg-gray-50 ${statusFilter === status ? 'bg-purple-50 text-purple-600 font-medium' : ''
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Campaign Cards Grid */}
                <div>
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                            <span className="ml-3 text-gray-600">Loading campaigns...</span>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                            <p className="text-red-600">{error}</p>
                        </div>
                    ) : filteredCampaigns.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {searchQuery || statusFilter !== 'All' ? 'No campaigns match your filters' : 'No campaigns yet'}
                            </h3>
                            <p className="text-gray-600 mb-6">
                                {searchQuery || statusFilter !== 'All'
                                    ? 'Try adjusting your search or filters'
                                    : 'Create your first campaign to get started!'}
                            </p>
                            {!searchQuery && statusFilter === 'All' && (
                                <Link
                                    href="/campaigns/new"
                                    className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                                >
                                    <Plus className="w-5 h-5" />
                                    Create Campaign
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-6">
                            {filteredCampaigns.map((campaign) => (
                                <div key={campaign.id} className="bg-white rounded-xl shadow-sm border hover:shadow-lg transition">
                                    <div className="p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 mb-2">{campaign.name}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                                                    {campaign.status}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="mb-4">
                                            <div className="flex items-center justify-between text-sm mb-2">
                                                <span className="text-gray-600">Progress</span>
                                                <span className="font-semibold text-gray-900">{campaign.progress}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all"
                                                    style={{ width: `${campaign.progress}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {/* Stats */}
                                        <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                                            <div>
                                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                                    <Users className="w-4 h-4" />
                                                    <span>Team</span>
                                                </div>
                                                <div className="text-lg font-semibold text-gray-900">{campaign.team_size}</div>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>Scheduled</span>
                                                </div>
                                                <div className="text-lg font-semibold text-gray-900">{campaign.scheduled_posts}</div>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-1">
                                                    <TrendingUp className="w-4 h-4" />
                                                    <span>Growth</span>
                                                </div>
                                                <div className="text-lg font-semibold text-green-600">+15%</div>
                                            </div>
                                        </div>

                                        <div className="text-sm text-gray-500 mt-4 mb-3">
                                            Created {new Date(campaign.created_at).toLocaleDateString()}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-3 pt-4 border-t">
                                            <Link
                                                href={`/collaborate?campaignId=${campaign.id}`}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                                            >
                                                <Users className="w-4 h-4" />
                                                Collaborate
                                            </Link>
                                            <button
                                                onClick={() => window.location.href = `/campaigns/${campaign.id}`}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                            >
                                                View Details
                                            </button>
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
