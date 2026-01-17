'use client';

import { useState } from 'react';
import { Sparkles, Copy, Download, RefreshCw, Wand2, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function AIGeneratorPage() {
    const [prompt, setPrompt] = useState('');
    const [contentType, setContentType] = useState('promotional');
    const [platform, setPlatform] = useState('Instagram');
    const [tone, setTone] = useState('professional');
    const [length, setLength] = useState('medium');
    const [generatedContent, setGeneratedContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const contentTypes = [
        { value: 'product-launch', label: '🚀 Product Launch', desc: 'Announce new products' },
        { value: 'promotional', label: '🔥 Promotional', desc: 'Sales and offers' },
        { value: 'educational', label: '📚 Educational', desc: 'Tips and guides' },
        { value: 'engagement', label: '💬 Engagement', desc: 'Questions and polls' },
        { value: 'announcement', label: '📢 Announcement', desc: 'News and updates' },
        { value: 'testimonial', label: '⭐ Testimonial', desc: 'Customer stories' },
        { value: 'story', label: '📖 Story', desc: 'Brand narratives' },
        { value: 'tips', label: '💡 Tips', desc: 'Quick advice' }
    ];

    const tones = [
        { value: 'professional', label: 'Professional', emoji: '💼' },
        { value: 'casual', label: 'Casual', emoji: '😊' },
        { value: 'enthusiastic', label: 'Enthusiastic', emoji: '🎉' },
        { value: 'inspirational', label: 'Inspirational', emoji: '✨' },
        { value: 'humorous', label: 'Humorous', emoji: '😄' },
        { value: 'urgent', label: 'Urgent', emoji: '⚡' }
    ];

    const generateContent = async () => {
        if (!prompt.trim()) {
            alert('Please enter a prompt!');
            return;
        }

        setLoading(true);
        setGeneratedContent('');

        try {
            const response = await fetch('/api/ai/generate-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    contentType,
                    platform,
                    tone,
                    length
                })
            });

            const data = await response.json();

            if (response.ok) {
                setGeneratedContent(data.content);
            } else {
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Generation error:', error);
            alert('Failed to generate content. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const downloadAsText = () => {
        const blob = new Blob([generatedContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-content-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
            {/* Header */}
            <header className="bg-white border-b shadow-sm">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">AI Content Generator</h1>
                                <p className="text-sm text-gray-600">Powered by Groq AI</p>
                            </div>
                        </div>
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-6 py-12">
                <div className="max-w-6xl mx-auto">
                    {/* Hero Section */}
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">
                            Create Engaging Marketing Copy in Seconds
                        </h2>
                        <p className="text-xl text-gray-600">
                            Let AI craft professional content tailored to your needs
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Left: Input Panel */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl shadow-lg border p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Content Settings</h3>

                                {/* Prompt */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        What do you want to create? *
                                    </label>
                                    <textarea
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="E.g., 'Promote our new summer collection of eco-friendly water bottles'"
                                        className="w-full h-32 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition resize-none"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Be specific about your product, service, or message
                                    </p>
                                </div>

                                {/* Content Type */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Content Type
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {contentTypes.map((type) => (
                                            <button
                                                key={type.value}
                                                onClick={() => setContentType(type.value)}
                                                className={`p-3 rounded-lg border-2 transition text-left ${contentType === type.value
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="font-medium text-sm">{type.label}</div>
                                                <div className="text-xs text-gray-500">{type.desc}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Platform */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Platform
                                    </label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {['Instagram', 'Twitter', 'LinkedIn', 'Facebook'].map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPlatform(p)}
                                                className={`px-4 py-2 rounded-lg border-2 transition font-medium ${platform === p
                                                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                                                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Tone */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tone
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {tones.map((t) => (
                                            <button
                                                key={t.value}
                                                onClick={() => setTone(t.value)}
                                                className={`px-3 py-2 rounded-lg border-2 transition text-sm ${tone === t.value
                                                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                                                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {t.emoji} {t.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Length */}
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Length
                                    </label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { value: 'short', label: 'Short', desc: '1-2 sentences' },
                                            { value: 'medium', label: 'Medium', desc: '3-5 sentences' },
                                            { value: 'long', label: 'Long', desc: '2-3 paragraphs' }
                                        ].map((l) => (
                                            <button
                                                key={l.value}
                                                onClick={() => setLength(l.value)}
                                                className={`p-2 rounded-lg border-2 transition ${length === l.value
                                                    ? 'border-purple-500 bg-purple-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="font-medium text-sm">{l.label}</div>
                                                <div className="text-xs text-gray-500">{l.desc}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Generate Button */}
                                <button
                                    onClick={generateContent}
                                    disabled={loading || !prompt.trim()}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg shadow-lg"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 className="w-5 h-5" />
                                            Generate Content
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Right: Output Panel */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-xl shadow-lg border p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">Generated Content</h3>
                                    {generatedContent && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={copyToClipboard}
                                                className="flex items-center gap-2 px-3 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
                                            >
                                                {copied ? (
                                                    <>
                                                        <CheckCircle className="w-4 h-4 text-green-600" />
                                                        Copied!
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-4 h-4" />
                                                        Copy
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={downloadAsText}
                                                className="flex items-center gap-2 px-3 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
                                            >
                                                <Download className="w-4 h-4" />
                                                Download
                                            </button>
                                            <button
                                                onClick={generateContent}
                                                disabled={loading}
                                                className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm disabled:opacity-50"
                                            >
                                                <RefreshCw className="w-4 h-4" />
                                                Regenerate
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {generatedContent ? (
                                    <div className="bg-gray-50 rounded-lg p-6 min-h-[400px]">
                                        <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                                            {generatedContent}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="bg-gray-50 rounded-lg p-12 min-h-[400px] flex flex-col items-center justify-center text-center">
                                        <Sparkles className="w-16 h-16 text-gray-300 mb-4" />
                                        <p className="text-gray-500 text-lg mb-2">Your AI-generated content will appear here</p>
                                        <p className="text-gray-400 text-sm">Fill in the settings and click "Generate Content"</p>
                                    </div>
                                )}
                            </div>

                            {/* Tips */}
                            <div className="bg-blue-50 rounded-xl border-2 border-blue-200 p-6">
                                <h4 className="font-bold text-blue-900 mb-3">💡 Pro Tips</h4>
                                <ul className="space-y-2 text-sm text-blue-800">
                                    <li>• Be specific in your prompt for better results</li>
                                    <li>• Try different tones to find the perfect voice</li>
                                    <li>• Regenerate multiple times for variations</li>
                                    <li>• Edit the output to add your personal touch</li>
                                    <li>• Use the copy button to paste into your editor</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
