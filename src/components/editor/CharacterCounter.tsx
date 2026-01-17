'use client';

import { AlertCircle, CheckCircle } from 'lucide-react';

interface CharacterCounterProps {
    text: string;
    platform: string;
}

export default function CharacterCounter({ text, platform }: CharacterCounterProps) {
    const limits: Record<string, number> = {
        'Twitter': 280,
        'Instagram': 2200,
        'LinkedIn': 3000,
        'Facebook': 63206
    };

    const limit = limits[platform] || 2200;
    const count = text.length;
    const percentage = (count / limit) * 100;
    const remaining = limit - count;

    const getColor = () => {
        if (percentage >= 100) return 'text-red-600';
        if (percentage >= 90) return 'text-orange-600';
        if (percentage >= 75) return 'text-yellow-600';
        return 'text-green-600';
    };

    const getBarColor = () => {
        if (percentage >= 100) return 'bg-red-500';
        if (percentage >= 90) return 'bg-orange-500';
        if (percentage >= 75) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getIcon = () => {
        if (percentage >= 100) return <AlertCircle className="w-4 h-4" />;
        return <CheckCircle className="w-4 h-4" />;
    };

    return (
        <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Character Count</span>
                <div className={`flex items-center gap-2 font-bold ${getColor()}`}>
                    {getIcon()}
                    <span>{count} / {limit}</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div
                    className={`h-2 rounded-full transition-all ${getBarColor()}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                />
            </div>

            {/* Status Message */}
            <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">
                    {percentage >= 100 ? (
                        <span className="text-red-600 font-semibold">⚠️ Over limit by {Math.abs(remaining)} characters</span>
                    ) : percentage >= 90 ? (
                        <span className="text-orange-600">⚠️ {remaining} characters remaining</span>
                    ) : (
                        <span className="text-gray-500">{remaining} characters remaining</span>
                    )}
                </span>
                <span className="text-gray-500">{platform}</span>
            </div>

            {/* Word Count */}
            <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-600">
                Words: {text.trim() ? text.trim().split(/\s+/).length : 0}
            </div>
        </div>
    );
}
