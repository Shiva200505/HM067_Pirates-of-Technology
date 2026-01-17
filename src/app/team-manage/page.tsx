'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Users, Plus, Mail, Shield, Trash2, Check, X, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function TeamPage() {
    const router = useRouter();
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('creator');
    const [inviting, setInviting] = useState(false);
    const [error, setError] = useState('');
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        getUserAndFetch();
    }, []);

    const getUserAndFetch = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);

                // Auto-accept any pending invitations for this user's email
                await autoAcceptPendingInvitations(user.id, user.email || '');

                fetchTeamMembers(user.id);
            } else {
                setError('Please login to view team');
                setLoading(false);
            }
        } catch (err) {
            console.error('Error getting user:', err);
            setLoading(false);
        }
    };

    const autoAcceptPendingInvitations = async (uid: string, email: string) => {
        try {
            // Find pending invitations for this email
            const { data: pendingInvitations } = await supabase
                .from('team_members')
                .select('*')
                .eq('member_email', email)
                .eq('status', 'pending');

            if (pendingInvitations && pendingInvitations.length > 0) {
                // Accept each pending invitation
                for (const invitation of pendingInvitations) {
                    await fetch('/api/team', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            invitationId: invitation.id,
                            userId: uid
                        })
                    });

                    // Auto-share all campaigns from the team owner
                    await fetch('/api/share-campaigns', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            ownerId: invitation.team_owner_id
                        })
                    });
                }
                console.log(`✅ Auto-accepted ${pendingInvitations.length} invitation(s) and shared campaigns`);
            }
        } catch (err) {
            console.error('Error auto-accepting invitations:', err);
        }
    };

    const fetchTeamMembers = async (uid: string) => {
        try {
            const response = await fetch(`/api/team?userId=${uid}`);
            const data = await response.json();
            setTeamMembers(data.team_members || []);
        } catch (err) {
            console.error('Error fetching team:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) {
            setError('User not found');
            return;
        }

        setInviting(true);
        setError('');

        try {
            const response = await fetch('/api/team', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: inviteEmail, role: inviteRole, userId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to invite');
            }

            setInviteEmail('');
            setShowInviteModal(false);
            fetchTeamMembers(userId);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setInviting(false);
        }
    };

    const handleRemove = async (memberId: string) => {
        if (!confirm('Remove this team member?')) return;
        if (!userId) return;

        try {
            await fetch(`/api/team?id=${memberId}&userId=${userId}`, { method: 'DELETE' });
            fetchTeamMembers(userId);
        } catch (err) {
            console.error('Error removing member:', err);
        }
    };

    const getStatusBadge = (status: string) => {
        const colors = {
            accepted: 'bg-green-100 text-green-700',
            pending: 'bg-yellow-100 text-yellow-700',
            declined: 'bg-red-100 text-red-700',
        };
        return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700';
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'marketer': return '👔';
            case 'creator': return '✨';
            case 'editor': return '✏️';
            default: return '👤';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="border-b bg-white">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Dashboard</span>
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
                            <p className="text-gray-600 mt-1">Invite and manage team members for collaboration</p>
                        </div>
                        <button
                            onClick={() => setShowInviteModal(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Invite Member
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                        <span className="ml-3 text-gray-600">Loading team...</span>
                    </div>
                ) : teamMembers.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
                        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No team members yet</h3>
                        <p className="text-gray-600 mb-6">Invite team members to collaborate on campaigns</p>
                        <button
                            onClick={() => setShowInviteModal(true)}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            <Plus className="w-5 h-5" />
                            Invite Your First Member
                        </button>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border">
                        <div className="p-6 border-b">
                            <h2 className="text-lg font-semibold text-gray-900">Team Members ({teamMembers.length})</h2>
                        </div>
                        <div className="divide-y">
                            {teamMembers.map((member) => (
                                <div key={member.id} className="p-6 hover:bg-gray-50 transition">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center text-2xl">
                                                {getRoleIcon(member.role)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-semibold text-gray-900">
                                                        {member.member?.full_name || member.member_email}
                                                    </h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(member.status)}`}>
                                                        {member.status}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                                    <span className="flex items-center gap-1">
                                                        <Mail className="w-4 h-4" />
                                                        {member.member_email}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Shield className="w-4 h-4" />
                                                        {member.role}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleRemove(member.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                            title="Remove member"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Invite Modal */}
                {showInviteModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-bold text-gray-900">Invite Team Member</h3>
                                <button
                                    onClick={() => setShowInviteModal(false)}
                                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>

                            <form onSubmit={handleInvite} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        placeholder="colleague@company.com"
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Role
                                    </label>
                                    <select
                                        value={inviteRole}
                                        onChange={(e) => setInviteRole(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                    >
                                        <option value="creator">Creator - Create and edit content</option>
                                        <option value="editor">Editor - Review and edit only</option>
                                        <option value="marketer">Marketer - Full campaign access</option>
                                    </select>
                                </div>

                                {error && (
                                    <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={inviting}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                                >
                                    {inviting ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Sending Invitation...
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="w-5 h-5" />
                                            Send Invitation
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
