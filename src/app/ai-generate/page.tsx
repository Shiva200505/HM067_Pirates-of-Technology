'use client';

import React, { useState } from 'react';
import { Sparkles, Copy, Loader2, Save, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AIGeneratePage() {
    const router = useRouter();
    const [prompt, setPrompt] = useState('');
    const [platform, setPlatform] = useState('Instagram');
    const [tone, setTone] = useState('Professional');
    const [generating, setGenerating] = useState(false);
    const [generatedContent, setGeneratedContent] = useState<string>(''); // Changed to string

    const generateContent = async () => {
        if (!prompt) return;

        setGenerating(true);
        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, platform, tone })
            });

            const data = await response.json();
            if (data.content) {
                setGeneratedContent(data.content);
            }
        } catch (error) {
            console.error('Failed to generate:', error);
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="mb-8">
                    <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 flex items-center gap-2 mb-4">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                        <Sparkles className="w-8 h-8 text-purple-600" />
                        AI Content Generator
                    </h1>
                    <p className="text-gray-600">Create engaging marketing copy in seconds using AI.</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                What would you like to post about?
                            </label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., Launching our new summer coffee blend with notes of caramel..."
                                className="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Platform
                                </label>
                                <select
                                    value={platform}
                                    onChange={(e) => setPlatform(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                                >
                                    <option>Instagram</option>
                                    <option>Twitter</option>
                                    <option>LinkedIn</option>
                                    <option>Facebook</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tone
                                </label>
                                <select
                                    value={tone}
                                    onChange={(e) => setTone(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
                                >
                                    <option>Professional</option>
                                    <option>Casual</option>
                                    <option>Excited</option>
                                    <option>Witty</option>
                                </select>
                            </div>
                        </div>

                        <button
                            onClick={generateContent}
                            disabled={generating || !prompt}
                            className={`w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all
                                ${generating || !prompt
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg hover:scale-[1.01]'
                                }`}
                        >
                            {generating ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Generating Magic...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5" />
                                    Generate Content
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {generatedContent && (
                    <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-purple-100 animate-fade-in">
                        <div className="flex items-center justify-between mb-4">
                            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                                {platform} • {tone}
                            </span>
                            <button
                                onClick={() => navigator.clipboard.writeText(generatedContent)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-50 rounded-lg"
                                title="Copy to clipboard"
                            >
                                <Copy className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="prose prose-purple max-w-none mb-6">
                            <p className="whitespace-pre-wrap text-gray-700 text-lg leading-relaxed">
                                {generatedContent}
                            </p>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => setGeneratedContent('')}
                                className="text-gray-500 hover:text-gray-700 px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Discard
                            </button>
                            <button
                                onClick={() => router.push('/calendar')}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm hover:shadow-md flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                Save Draft
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
