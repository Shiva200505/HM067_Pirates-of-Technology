'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, MessageSquare, Send } from 'lucide-react';

interface ReviewPanelProps {
    contentId: string;
    reviewStatus: string;
    reviewNotes?: string;
    onStatusChange: () => void;
}

export default function ReviewPanel({ contentId, reviewStatus, reviewNotes, onStatusChange }: ReviewPanelProps) {
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAction = async (action: 'submit' | 'approve' | 'reject' | 'reset') => {
        setLoading(true);
        try {
            const response = await fetch('/api/review', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contentId,
                    action,
                    reviewNotes: notes || undefined
                })
            });

            if (response.ok) {
                alert(`Content ${action}ed successfully!`);
                setNotes('');
                onStatusChange();
            } else {
                const data = await response.json();
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to update review status');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = () => {
        const badges: Record<string, { color: string; text: string }> = {
            draft: { color: 'bg-gray-100 text-gray-700', text: 'Draft' },
            in_review: { color: 'bg-blue-100 text-blue-700', text: 'In Review' },
            approved: { color: 'bg-green-100 text-green-700', text: 'Approved' },
            rejected: { color: 'bg-red-100 text-red-700', text: 'Rejected' }
        };

        const badge = badges[reviewStatus] || badges.draft;

        return (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}>
                {badge.text}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Review Status</h3>
                {getStatusBadge()}
            </div>

            {/* Previous Review Notes */}
            {reviewNotes && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-start gap-2">
                        <MessageSquare className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-blue-900 mb-1">Review Notes</p>
                            <p className="text-sm text-blue-700">{reviewNotes}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Action Buttons based on status */}
            <div className="space-y-3">
                {reviewStatus === 'draft' && (
                    <>
                        <button
                            onClick={() => handleAction('submit')}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            Submit for Review
                        </button>
                    </>
                )}

                {reviewStatus === 'in_review' && (
                    <>
                        <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Review Notes (Optional)
                            </label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add notes about your review..."
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition resize-none"
                                rows={3}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleAction('approve')}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                            >
                                <CheckCircle className="w-4 h-4" />
                                Approve
                            </button>
                            <button
                                onClick={() => handleAction('reject')}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                            >
                                <XCircle className="w-4 h-4" />
                                Reject
                            </button>
                        </div>
                    </>
                )}

                {(reviewStatus === 'approved' || reviewStatus === 'rejected') && (
                    <button
                        onClick={() => handleAction('reset')}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                    >
                        Reset to Draft
                    </button>
                )}
            </div>

            {/* Info */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">
                    {reviewStatus === 'draft' && '💡 Submit content for editor review when ready'}
                    {reviewStatus === 'in_review' && '👀 Editors can approve or reject this content'}
                    {reviewStatus === 'approved' && '✅ Content approved and ready for publishing'}
                    {reviewStatus === 'rejected' && '❌ Content needs revision before resubmission'}
                </p>
            </div>
        </div>
    );
}
