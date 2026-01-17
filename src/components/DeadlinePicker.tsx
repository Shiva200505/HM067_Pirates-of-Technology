'use client';

import { Calendar, Clock } from 'lucide-react';

interface DeadlinePickerProps {
    deadline: string | null;
    onChange: (deadline: string) => void;
}

export default function DeadlinePicker({ deadline, onChange }: DeadlinePickerProps) {
    const formatDeadlineDisplay = (dateString: string | null) => {
        if (!dateString) return 'No deadline set';

        const date = new Date(dateString);
        const now = new Date();
        const diffTime = date.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let urgencyColor = 'text-gray-600';
        let urgencyText = '';

        if (diffDays < 0) {
            urgencyColor = 'text-red-600';
            urgencyText = 'Overdue!';
        } else if (diffDays === 0) {
            urgencyColor = 'text-orange-600';
            urgencyText = 'Due today';
        } else if (diffDays === 1) {
            urgencyColor = 'text-orange-600';
            urgencyText = 'Due tomorrow';
        } else if (diffDays <= 3) {
            urgencyColor = 'text-yellow-600';
            urgencyText = `${diffDays} days left`;
        } else {
            urgencyColor = 'text-green-600';
            urgencyText = `${diffDays} days left`;
        }

        return {
            urgencyColor, urgencyText, formatted: date.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
    };

    const deadlineInfo = deadline ? formatDeadlineDisplay(deadline) : null;

    // Get minimum datetime (current time)
    const getMinDateTime = () => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 16);
    };

    return (
        <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-purple-600" />
                <label className="text-sm font-medium text-gray-700">
                    Content Deadline
                </label>
            </div>

            <input
                type="datetime-local"
                value={deadline ? new Date(deadline).toISOString().slice(0, 16) : ''}
                onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : '')}
                min={getMinDateTime()}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
            />

            {deadlineInfo && typeof deadlineInfo !== 'string' && (
                <div className={`mt-3 flex items-center gap-2 text-sm ${deadlineInfo.urgencyColor}`}>
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">{deadlineInfo.urgencyText}</span>
                    <span className="text-gray-500">• {deadlineInfo.formatted}</span>
                </div>
            )}

            {!deadline && (
                <p className="mt-2 text-xs text-gray-500">
                    💡 Set a deadline to help track content completion
                </p>
            )}
        </div>
    );
}
