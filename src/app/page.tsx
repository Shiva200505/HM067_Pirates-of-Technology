'use client';

import Link from 'next/link';
import { Sparkles, LayoutDashboard, Settings, LogOut } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
            {/* Header */}
            <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-8 h-8 text-purple-600" />
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            MarketMind
                        </h1>
                    </div>
                    <nav className="flex items-center gap-6">
                        <Link href="/dashboard" className="text-sm font-medium hover:text-purple-600 transition">
                            Dashboard
                        </Link>
                        <Link href="/login" className="text-sm font-medium hover:text-purple-600 transition">
                            Login
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="container mx-auto px-4 py-20">
                <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                        <Sparkles className="w-4 h-4" />
                        <span>AI-Powered Marketing Platform</span>
                    </div>

                    <h2 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                        Create, Collaborate,
                        <br />
                        <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                            Conquer Marketing
                        </span>
                    </h2>

                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        The unified platform where AI does the heavy lifting while humans do the creative direction.
                        Generate content, manage campaigns, and collaborate—all in one place.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/dashboard"
                            className="px-8 py-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition shadow-lg hover:shadow-xl"
                        >
                            Get Started Free
                        </Link>
                        <Link
                            href="/demo"
                            className="px-8 py-4 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-50 transition border-2 border-purple-200"
                        >
                            Watch Demo
                        </Link>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="mt-32 grid md:grid-cols-3 gap-8">
                    <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                            <Sparkles className="w-6 h-6 text-purple-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">AI Content Generation</h3>
                        <p className="text-gray-600">
                            Generate engaging social media captions, blog posts, and ad copy in seconds with GPT-powered AI.
                        </p>
                    </div>

                    <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                            <LayoutDashboard className="w-6 h-6 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Unified Dashboard</h3>
                        <p className="text-gray-600">
                            Manage all campaigns, assets, and team collaboration from a single, intuitive dashboard.
                        </p>
                    </div>

                    <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                            <Settings className="w-6 h-6 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Smart Automation</h3>
                        <p className="text-gray-600">
                            Schedule posts, automate workflows, and track performance across all your channels.
                        </p>
                    </div>
                </div>

                {/* Stats Section */}
                <div className="mt-24 bg-white rounded-2xl shadow-xl p-12">
                    <div className="grid md:grid-cols-4 gap-8 text-center">
                        <div>
                            <div className="text-4xl font-bold text-purple-600">10x</div>
                            <div className="text-gray-600 mt-2">Faster Content Creation</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-blue-600">500+</div>
                            <div className="text-gray-600 mt-2">Templates Available</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-green-600">95%</div>
                            <div className="text-gray-600 mt-2">Time Saved</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-orange-600">24/7</div>
                            <div className="text-gray-600 mt-2">AI Assistance</div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t mt-32 py-8">
                <div className="container mx-auto px-4 text-center text-gray-600">
                    <p>Built for HACK MATRIX 4.0 | Team HM067 | PS007 - AI-Powered Marketing Platform</p>
                </div>
            </footer>
        </div>
    );
}
