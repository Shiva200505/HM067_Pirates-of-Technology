'use client';

import { useState, useEffect } from 'react';
import {
    Sparkles, LayoutDashboard, FileText, Image, Calendar,
    Settings, LogOut, Plus, Wand2, Upload, Users, TrendingUp, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
    const router = useRouter();
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [stats, setStats] = useState({
        totalCampaigns: 0,
        activeCampaigns: 0,
        totalAssets: 0,
        totalContent: 0,
        teamMembers: 0
    });
    const [user, setUser] = useState<any>(null);
    const [userRole, setUserRole] = useState<string>('marketer'); // Default role
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const { data: { user: currentUser } } = await supabase.auth.getUser();

            if (!currentUser) {
                router.push('/login');
                return;
            }

            setUser(currentUser);

            // Detect user role from users table (signup role)
            const { data: userProfile } = await supabase
                .from('users')
                .select('role')
                .eq('id', currentUser.id)
                .single();

            if (userProfile?.role) {
                setUserRole(userProfile.role.toLowerCase());
            }


            // Fetch campaigns
            const { data: campaignsData } = await supabase
                .from('campaigns')
                .select('*')
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false })
                .limit(5);

            setCampaigns(campaignsData || []);

            // Fetch stats - Total campaigns
            const { data: allCampaigns } = await supabase
                .from('campaigns')
                .select('id, status')
                .eq('user_id', currentUser.id);

            // Count active campaigns
            const activeCampaignsCount = allCampaigns?.filter(c => c.status === 'Active').length || 0;

            // Fetch assets count
            const { data: assetsData } = await supabase
                .from('assets')
                .select('id')
                .eq('user_id', currentUser.id);

            // Fetch content count
            const { data: contentData } = await supabase
                .from('content')
                .select('id')
                .eq('user_id', currentUser.id);

            // Fetch team members count (disabled - table doesn't exist)
            // const { data: teamData } = await supabase
            //     .from('team_members')
            //     .select('id')
            //     .eq('team_owner_id', currentUser.id);

            setStats({
                totalCampaigns: allCampaigns?.length || 0,
                activeCampaigns: activeCampaignsCount,
                totalAssets: assetsData?.length || 0,
                totalContent: contentData?.length || 0,
                teamMembers: 0 // Disabled until team_members table is created
            });

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r z-40">
                <div className="p-6">
                    <div className="flex items-center gap-2 mb-8">
                        <Sparkles className="w-8 h-8 text-purple-600" />
                        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            MarketMind
                        </h1>
                    </div>

                    <nav className="space-y-2">
                        <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-600 rounded-lg font-medium">
                            <LayoutDashboard className="w-5 h-5" />
                            Dashboard
                        </Link>


                        {/* All roles: Campaigns (Creators see shared campaigns) */}
                        <Link href="/campaigns" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                            <FileText className="w-5 h-5" />
                            Campaigns
                        </Link>


                        {/* Creators & Marketers: Assets */}
                        {(userRole === 'creator' || userRole === 'marketer') && (
                            <Link href="/assets" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                                <Image className="w-5 h-5" />
                                Assets
                            </Link>
                        )}

                        {/* Creator & Editor: Content Editor */}
                        {(userRole === 'creator' || userRole === 'editor') && (
                            <Link href="/collaborate" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                                <FileText className="w-5 h-5" />
                                Content Editor
                            </Link>
                        )}

                        {/* All roles: Calendar */}
                        <Link href="/calendar" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                            <Calendar className="w-5 h-5" />
                            Calendar
                        </Link>

                        {/* Marketer only: Team Management */}
                        {userRole === 'marketer' && (
                            <Link href="/team-manage" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                                <Users className="w-5 h-5" />
                                Team
                            </Link>
                        )}

                        {/* Creators & Marketers: AI Generator */}
                        {(userRole === 'creator' || userRole === 'marketer') && (
                            <Link href="/generate" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-smooth">
                                <Wand2 className="w-5 h-5" />
                                AI Generator
                            </Link>
                        )}
                    </nav>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 border-t bg-gray-50">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-purple-600 font-semibold">
                                {user?.email?.charAt(0).toUpperCase() || 'U'}
                            </span>
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-medium capitalize">{userRole}</div>
                            <div className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-smooth font-medium"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 p-8">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
                    <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your campaigns.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border hover-lift card-modern animate-fade-in animate-stagger-1">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Total Campaigns</span>
                            <FileText className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.totalCampaigns}</div>
                        <div className="text-sm text-purple-600 mt-1">{stats.activeCampaigns} active</div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border hover-lift card-modern animate-fade-in animate-stagger-2">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Total Assets</span>
                            <Image className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.totalAssets}</div>
                        <div className="text-sm text-blue-600 mt-1">Organized & ready</div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border hover-lift card-modern animate-fade-in animate-stagger-3">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Content Pieces</span>
                            <Wand2 className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.totalContent}</div>
                        <div className="text-sm text-green-600 mt-1">Created</div>
                    </div>

                    {/* Team Members - Marketers only */}
                    {userRole === 'marketer' && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border hover-lift card-modern animate-fade-in animate-stagger-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-gray-600 text-sm">Team Members</span>
                                <Users className="w-5 h-5 text-orange-600" />
                            </div>
                            <div className="text-3xl font-bold text-gray-900">{stats.teamMembers}</div>
                            <div className="text-sm text-orange-600 mt-1">Collaborating</div>
                        </div>
                    )}
                </div>

                {/* Campaigns Section */}
                <div className="bg-white rounded-xl shadow-sm border">
                    <div className="p-6 border-b flex items-center justify-between">
                        <h3 className="text-xl font-bold text-gray-900">Recent Campaigns</h3>
                        {/* Only marketers can create campaigns */}
                        {userRole === 'marketer' && (
                            <Link
                                href="/campaigns/new"
                                className="flex items-center gap-2 px-4 py-2 gradient-purple text-white rounded-lg hover:shadow-lg transition-smooth hover-scale"
                            >
                                <Plus className="w-5 h-5" />
                                New Campaign
                            </Link>
                        )}
                    </div>

                    {campaigns.length === 0 ? (
                        <div className="p-12 text-center">
                            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No campaigns yet</h3>
                            <p className="text-gray-600 mb-6">
                                {userRole === 'editor'
                                    ? 'No campaigns available to review'
                                    : userRole === 'creator'
                                        ? 'No campaigns available. Contact your marketer to create campaigns.'
                                        : 'Create your first campaign to get started'
                                }
                            </p>
                            {userRole === 'marketer' && (
                                <Link
                                    href="/campaigns/new"
                                    className="inline-flex items-center gap-2 px-6 py-3 gradient-purple text-white rounded-lg hover:shadow-lg transition-smooth hover-scale"
                                >
                                    <Plus className="w-5 h-5" />
                                    Create Campaign
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="divide-y">
                            {campaigns.map((campaign, index) => (
                                <div key={campaign.id} className={`p-6 hover:bg-gray-50 transition-smooth card-modern animate-fade-in animate-stagger-${Math.min(index + 1, 4)}`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h4 className="text-lg font-semibold text-gray-900">{campaign.name}</h4>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${campaign.status === 'Active'
                                                    ? 'bg-green-100 text-green-700'
                                                    : campaign.status === 'Draft'
                                                        ? 'bg-gray-100 text-gray-700'
                                                        : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {campaign.status}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-6 text-sm text-gray-600">
                                                <span>Created {new Date(campaign.created_at).toLocaleDateString()}</span>
                                                <span>Progress: {campaign.progress}%</span>
                                                <span>Team: {campaign.team_size}</span>
                                            </div>
                                        </div>
                                        <Link
                                            href={`/campaigns/${campaign.id}`}
                                            className="px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-smooth font-medium"
                                        >
                                            View Details →
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Role-Based Quick Actions */}
                <div className="mt-8">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium capitalize">
                            {userRole} Dashboard
                        </span>
                    </div>

                    {/* Creator Dashboard */}
                    {userRole === 'creator' && (
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link href="/generate" className="bg-gradient-to-br from-purple-500 to-purple-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-1">
                                <Wand2 className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">AI Content Generator</h4>
                                <p className="text-purple-100">Create engaging captions with AI</p>
                            </Link>

                            <Link href="/assets" className="bg-gradient-to-br from-pink-500 to-pink-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-2">
                                <Image className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Asset Library</h4>
                                <p className="text-pink-100">Upload and manage creative assets</p>
                            </Link>

                            <Link href="/collaborate" className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-3">
                                <FileText className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Content Editor</h4>
                                <p className="text-indigo-100">Write and edit content collaboratively</p>
                            </Link>
                        </div>
                    )}

                    {/* Editor Dashboard */}
                    {userRole === 'editor' && (
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link href="/collaborate" className="bg-gradient-to-br from-blue-500 to-blue-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-1">
                                <FileText className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Review Content</h4>
                                <p className="text-blue-100">Edit and approve team content</p>
                            </Link>

                            <Link href="/campaigns" className="bg-gradient-to-br from-teal-500 to-teal-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-2">
                                <TrendingUp className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Campaign Overview</h4>
                                <p className="text-teal-100">Monitor campaign progress</p>
                            </Link>

                            <Link href="/calendar" className="bg-gradient-to-br from-cyan-500 to-cyan-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-3">
                                <Calendar className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Content Calendar</h4>
                                <p className="text-cyan-100">Schedule and organize posts</p>
                            </Link>
                        </div>
                    )}

                    {/* Marketer Dashboard (Default) */}
                    {userRole === 'marketer' && (
                        <div className="grid md:grid-cols-3 gap-6">
                            <Link href="/campaigns/new" className="bg-gradient-to-br from-orange-500 to-orange-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-1">
                                <Plus className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">New Campaign</h4>
                                <p className="text-orange-100">Launch a new marketing campaign</p>
                            </Link>

                            <Link href="/predictive-schedule" className="bg-gradient-to-br from-blue-500 to-blue-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-2">
                                <Calendar className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Smart Scheduling</h4>
                                <p className="text-blue-100">AI-powered optimal posting times</p>
                            </Link>

                            <Link href="/team-manage" className="bg-gradient-to-br from-green-500 to-green-700 p-6 rounded-xl text-white hover:shadow-xl transition-smooth hover-lift animate-fade-in animate-stagger-3">
                                <Users className="w-8 h-8 mb-3" />
                                <h4 className="text-xl font-bold mb-2">Manage Team</h4>
                                <p className="text-green-100">Invite and collaborate with team</p>
                            </Link>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
