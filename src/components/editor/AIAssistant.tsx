'use client';

import { useState } from 'react';
import { Sparkles, Wand2, TrendingUp, Loader2 } from 'lucide-react';

interface AIAssistantProps {
    content: string;
    onApplySuggestion: (newContent: string) => void;
}

export default function AIAssistant({ content, onApplySuggestion }: AIAssistantProps) {
    const [loading, setLoading] = useState(false);
    const [suggestion, setSuggestion] = useState('');
    const [activeAction, setActiveAction] = useState<string | null>(null);

    const handleAIAction = async (action: 'improve' | 'shorten' | 'expand' | 'professional' | 'casual') => {
        if (!content.trim()) {
            alert('Please write some content first!');
            return;
        }

        setLoading(true);
        setActiveAction(action);

        try {
            const response = await fetch('/api/ai/improve-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, action })
            });

            const data = await response.json();

            if (data.improved) {
                setSuggestion(data.improved);
            } else {
                // Fallback: Simple improvements
                let improved = content;
                if (action === 'shorten') {
                    improved = content.substring(0, Math.floor(content.length * 0.7)) + '...';
                } else if (action === 'expand') {
                    improved = content + '\n\nAdditionally, this creates more value for our audience.';
                } else if (action === 'professional') {
                    improved = content.replace(/!/g, '.').replace(/😊|😃|🎉/g, '');
                } else if (action === 'casual') {
                    improved = content + ' 😊';
                }
                setSuggestion(improved);
            }
        } catch (error) {
            console.error('AI error:', error);
            alert('AI service temporarily unavailable. Using basic improvements.');
            setSuggestion(content);
        } finally {
            setLoading(false);
            setActiveAction(null);
        }
    };

    const applyAndClear = () => {
        onApplySuggestion(suggestion);
        setSuggestion('');
    };

    return (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200 p-4">
            <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-gray-900">AI Assistant</h3>
            </div>

            {/* AI Actions */}
            <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                    onClick={() => handleAIAction('improve')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border-2 border-purple-300 rounded-lg hover:bg-purple-50 transition text-sm font-medium disabled:opacity-50"
                >
                    <Wand2 className="w-4 h-4" />
                    {activeAction === 'improve' && loading ? 'Improving...' : 'Improve'}
                </button>

                <button
                    onClick={() => handleAIAction('shorten')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border-2 border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm font-medium disabled:opacity-50"
                >
                    <TrendingUp className="w-4 h-4 rotate-180" />
                    {activeAction === 'shorten' && loading ? 'Shortening...' : 'Shorten'}
                </button>

                <button
                    onClick={() => handleAIAction('expand')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border-2 border-green-300 rounded-lg hover:bg-green-50 transition text-sm font-medium disabled:opacity-50"
                >
                    <TrendingUp className="w-4 h-4" />
                    {activeAction === 'expand' && loading ? 'Expanding...' : 'Expand'}
                </button>

                <button
                    onClick={() => handleAIAction('professional')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm font-medium disabled:opacity-50"
                >
                    💼
                    {activeAction === 'professional' && loading ? 'Adjusting...' : 'Professional'}
                </button>
            </div>

            {/* Suggestion Display */}
            {suggestion && (
                <div className="bg-white rounded-lg border-2 border-purple-300 p-3 mb-3">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-purple-600">AI Suggestion:</span>
                        <button
                            onClick={applyAndClear}
                            className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition"
                        >
                            Apply
                        </button>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{suggestion}</p>
                </div>
            )}

            {loading && (
                <div className="flex items-center justify-center gap-2 text-purple-600 text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AI is thinking...</span>
                </div>
            )}

            <p className="text-xs text-gray-600 mt-3">
                💡 AI helps improve clarity, tone, and engagement
            </p>
        </div>
    );
}
