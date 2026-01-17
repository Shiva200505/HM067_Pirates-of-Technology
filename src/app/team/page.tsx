'use client';

import { Users, Github, Linkedin, Mail, ArrowLeft, Code, Palette, Database, FileCheck } from 'lucide-react';
import Link from 'next/link';

export default function TeamPage() {
    const teamMembers = [
        {
            id: 1,
            name: 'Shivam Sawant',
            role: 'Full Stack Developer',
            email: 'shivam.sawant23@vit.edu',
            github: 'Shiva200505',
            linkedin: '#',
            icon: Code,
            skills: ['Next.js', 'TypeScript', 'Supabase'],
            contributions: 'Project Lead, Backend & Database Integration',
        },
        {
            id: 2,
            name: 'Team Member 2',
            role: 'Frontend Developer',
            email: 'member2@example.com',
            github: '#',
            linkedin: '#',
            icon: Palette,
            skills: ['React', 'Tailwind CSS', 'UI/UX'],
            contributions: 'UI Design, Landing Page, Dashboard',
        },
        {
            id: 3,
            name: 'Team Member 3',
            role: 'AI/ML Engineer',
            email: 'member3@example.com',
            github: '#',
            linkedin: '#',
            icon: Database,
            skills: ['OpenAI API', 'Python', 'AI Integration'],
            contributions: 'AI Content Generation, API Integration',
        },
        {
            id: 4,
            name: 'Team Member 4',
            role: 'Documentation & Testing',
            email: 'member4@example.com',
            github: '#',
            linkedin: '#',
            icon: FileCheck,
            skills: ['Testing', 'Documentation', 'QA'],
            contributions: 'Documentation, Testing, PPT Preparation',
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
            <header className="border-b bg-white sticky top-0 z-50 shadow-sm">
                <div className="container mx-auto px-6 py-4">
                    <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm">Back to Home</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Users className="w-8 h-8 text-purple-600" />
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Our Team</h1>
                            <p className="text-gray-600">Meet Team HM067 - HACK MATRIX 4.0</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                {/* Team Introduction */}
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                        Team HM067
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                        A passionate group of developers building an AI-powered marketing platform
                        to revolutionize how businesses manage their marketing campaigns.
                    </p>
                    <div className="mt-6 flex items-center justify-center gap-4">
                        <div className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                            PCCOE, Pune
                        </div>
                        <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                            HACK MATRIX 4.0
                        </div>
                        <div className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                            PS007 - AI Marketing Platform
                        </div>
                    </div>
                </div>

                {/* Team Members Grid */}
                <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                    {teamMembers.map((member) => {
                        const IconComponent = member.icon;
                        return (
                            <div
                                key={member.id}
                                className="bg-white rounded-2xl shadow-lg border hover:shadow-2xl transition-all duration-300 overflow-hidden"
                            >
                                {/* Header with gradient */}
                                <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
                                    <div className="flex items-start gap-4">
                                        <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                                            <IconComponent className="w-8 h-8" />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-2xl font-bold mb-1">{member.name}</h3>
                                            <p className="text-purple-100">{member.role}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    {/* Skills */}
                                    <div className="mb-4">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Skills</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {member.skills.map((skill, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Contributions */}
                                    <div className="mb-4">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Contributions</h4>
                                        <p className="text-sm text-gray-600">{member.contributions}</p>
                                    </div>

                                    {/* Contact Links */}
                                    <div className="flex items-center gap-3 pt-4 border-t">
                                        <a
                                            href={`mailto:${member.email}`}
                                            className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition"
                                        >
                                            <Mail className="w-4 h-4" />
                                            Email
                                        </a>
                                        <a
                                            href={`https://github.com/${member.github}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-3 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg text-sm transition"
                                        >
                                            <Github className="w-4 h-4" />
                                            GitHub
                                        </a>
                                        <a
                                            href={member.linkedin}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition"
                                        >
                                            <Linkedin className="w-4 h-4" />
                                            LinkedIn
                                        </a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Project Stats */}
                <div className="mt-16 bg-white rounded-2xl shadow-lg p-8 max-w-4xl mx-auto">
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Project Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-purple-600 mb-2">100%</div>
                            <div className="text-sm text-gray-600">Feature Complete</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-blue-600 mb-2">15+</div>
                            <div className="text-sm text-gray-600">Files Created</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-green-600 mb-2">2000+</div>
                            <div className="text-sm text-gray-600">Lines of Code</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-bold text-orange-600 mb-2">6</div>
                            <div className="text-sm text-gray-600">Core Features</div>
                        </div>
                    </div>
                </div>

                {/* Call to Action */}
                <div className="mt-12 text-center">
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-xl transition-all"
                    >
                        View Our Platform
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                    </Link>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 mt-16">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-gray-400">
                        Built with 💜 for HACK MATRIX 4.0 | Team HM067 | PCCOE
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                        Problem Statement PS007 - AI-Powered Marketing Platform
                    </p>
                </div>
            </footer>
        </div>
    );
}
