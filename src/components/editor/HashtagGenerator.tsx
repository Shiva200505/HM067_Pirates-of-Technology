'use client';

import { useState } from 'react';
import { Hash, Copy, Sparkles, TrendingUp, Loader2 } from 'lucide-react';

interface HashtagGeneratorProps {
    content: string;
    platform: string;
    onInsertHashtags: (hashtags: string) => void;
}

export default function HashtagGenerator({ content, platform, onInsertHashtags }: HashtagGeneratorProps) {
    const [hashtags, setHashtags] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const generateHashtags = async () => {
        if (!content.trim()) {
            alert('Write some content first to generate relevant hashtags!');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/ai/generate-hashtags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, platform })
            });

            const data = await response.json();

            if (data.hashtags) {
                setHashtags(data.hashtags);
            } else {
                // Fallback: Generate basic hashtags from content
                const words = content.toLowerCase()
                    .replace(/[^\w\s]/g, '')
                    .split(/\s+/)
                    .filter((word: string) => word.length > 3);

                const uniqueWords = Array.from(new Set(words)).slice(0, 5);
                const generated = uniqueWords.map((word: string) =>
                    `#${word.charAt(0).toUpperCase() + word.slice(1)}`
                );

                // Add platform-specific trending tags
                const trending = {
                    'Instagram': ['#InstaGood', '#PhotoOfTheDay', '#Trending'],
                    'Twitter': ['#Trending', '#Viral', '#MustRead'],
                    'LinkedIn': ['#Professional', '#Business', '#Career'],
                    'Facebook': ['#Community', '#Share', '#Connect']
                };

                setHashtags(Array.from(new Set([...generated, ...(trending[platform as keyof typeof trending] || [])])).slice(0, 10));
            }
        } catch (error) {
            console.error('Hashtag generation error:', error);
            // Fallback hashtags
            setHashtags(['#Marketing', '#Content', '#SocialMedia', '#Engagement', '#Digital']);
        } finally {
            setLoading(false);
        }
    };

    const copyHashtags = () => {
        const hashtagText = hashtags.join(' ');
        navigator.clipboard.writeText(hashtagText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const insertHashtags = () => {
        const hashtagText = '\n\n' + hashtags.join(' ');
        onInsertHashtags(hashtagText);
    };

    return (
        <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Hash className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-gray-900">Hashtag Generator</h3>
                </div>
                <button
                    onClick={generateHashtags}
                    disabled={loading}
                    className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-4 h-4" />
                            Generate
                        </>
                    )}
                </button>
            </div>

            {/* Hashtag Display */}
            {hashtags.length > 0 && (
                <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        {hashtags.map((tag, index) => (
                            <span
                                key={index}
                                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={copyHashtags}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
                        >
                            <Copy className="w-4 h-4" />
                            {copied ? 'Copied!' : 'Copy All'}
                        </button>
                        <button
                            onClick={insertHashtags}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                        >
                            <TrendingUp className="w-4 h-4" />
                            Insert
                        </button>
                    </div>
                </div>
            )}

            {hashtags.length === 0 && !loading && (
                <p className="text-sm text-gray-500 text-center py-4">
                    Click Generate to get AI-powered hashtag suggestions
                </p>
            )}

            <p className="text-xs text-gray-600 mt-3">
                💡 AI generates relevant hashtags based on your content
            </p>
        </div>
    );
}
