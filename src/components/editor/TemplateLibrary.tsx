'use client';

import { useState, useEffect } from 'react';
import { BookOpen, X, Search, Sparkles } from 'lucide-react';

interface Template {
    id: string;
    name: string;
    category: string;
    platform: string;
    template_text: string;
}

interface TemplateLibraryProps {
    onSelectTemplate: (text: string) => void;
}

export default function TemplateLibrary({ onSelectTemplate }: TemplateLibraryProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Built-in templates (fallback)
    const builtInTemplates: Template[] = [
        {
            id: '1',
            name: 'Product Launch',
            category: 'Product',
            platform: 'All',
            template_text: '🚀 Exciting News! We\'re thrilled to announce [Product Name]!\n\n✨ Key Features:\n• [Feature 1]\n• [Feature 2]\n• [Feature 3]\n\n🎯 Available now at [Link]\n\n#ProductLaunch #Innovation #NewRelease'
        },
        {
            id: '2',
            name: 'Event Announcement',
            category: 'Event',
            platform: 'All',
            template_text: '📅 Save the Date!\n\nJoin us for [Event Name] on [Date] at [Time]\n\n📍 Location: [Venue]\n\n🎟️ Register now: [Link]\n\nDon\'t miss out on this amazing opportunity!\n\n#Event #Community #JoinUs'
        },
        {
            id: '3',
            name: 'Sale Promotion',
            category: 'Sales',
            platform: 'All',
            template_text: '🔥 FLASH SALE ALERT! 🔥\n\nGet [X]% OFF on [Product/Category]!\n\n⏰ Limited time only: [Duration]\n💰 Use code: [PROMO CODE]\n🛒 Shop now: [Link]\n\nHurry, while stocks last!\n\n#Sale #Discount #Shopping #LimitedOffer'
        },
        {
            id: '4',
            name: 'Behind the Scenes',
            category: 'Engagement',
            platform: 'Instagram',
            template_text: '👀 Behind the Scenes\n\nEver wondered how we [process/create/make] [product/service]?\n\nSwipe to see our team in action! ➡️\n\n❤️ Double tap if you love what we do!\n\n#BTS #BehindTheScenes #TeamWork #Process'
        },
        {
            id: '5',
            name: 'Customer Testimonial',
            category: 'Social Proof',
            platform: 'All',
            template_text: '⭐⭐⭐⭐⭐\n\n"[Customer Quote]" - [Customer Name]\n\nWe love hearing from our amazing customers! 💙\n\nWant to share your experience? Comment below! 👇\n\n#CustomerLove #Testimonial #Review #HappyCustomers'
        },
        {
            id: '6',
            name: 'Tips & Tricks',
            category: 'Educational',
            platform: 'LinkedIn',
            template_text: '💡 Pro Tip: [Main Tip]\n\nHere\'s how to [achieve goal]:\n\n1️⃣ [Step 1]\n2️⃣ [Step 2]\n3️⃣ [Step 3]\n\nTry this and let me know your results!\n\n#Tips #Professional #Learning #Growth'
        },
        {
            id: '7',
            name: 'Question/Poll',
            category: 'Engagement',
            platform: 'All',
            template_text: '🤔 Quick Question!\n\n[Your Question Here]?\n\nA) [Option A]\nB) [Option B]\nC) [Option C]\n\nComment your answer below! 👇\n\n#Poll #Community #Engagement #YourOpinion'
        },
        {
            id: '8',
            name: 'Motivational Quote',
            category: 'Inspiration',
            platform: 'All',
            template_text: '✨ Monday Motivation ✨\n\n"[Inspirational Quote]"\n\n💪 Tag someone who needs to see this!\n\n#Motivation #Inspiration #MondayMotivation #Success'
        }
    ];

    useEffect(() => {
        // Load templates (use built-in for now)
        setTemplates(builtInTemplates);
        setFilteredTemplates(builtInTemplates);
    }, []);

    useEffect(() => {
        let filtered = templates;

        // Filter by category
        if (selectedCategory !== 'All') {
            filtered = filtered.filter(t => t.category === selectedCategory);
        }

        // Filter by search
        if (searchQuery) {
            filtered = filtered.filter(t =>
                t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.template_text.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setFilteredTemplates(filtered);
    }, [searchQuery, selectedCategory, templates]);

    // Get unique categories
    const categories = ['All', ...Array.from(new Set(templates.map(t => t.category)))];

    const handleSelectTemplate = (template: Template) => {
        onSelectTemplate(template.template_text);
        setIsOpen(false);
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition shadow-md"
            >
                <BookOpen className="w-5 h-5" />
                <span className="font-medium">Browse Templates</span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="p-6 border-b flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-purple-600" />
                        <h2 className="text-2xl font-bold text-gray-900">Content Templates</h2>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search & Filter */}
                <div className="p-6 border-b space-y-4">
                    <div className="relative">
                        <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search templates..."
                            className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none"
                        />
                    </div>

                    <div className="flex gap-2 flex-wrap">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedCategory === category
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Templates Grid */}
                <div className="flex-1 overflow-y-auto p-6">
                    {filteredTemplates.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No templates found. Try adjusting your search.
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {filteredTemplates.map(template => (
                                <div
                                    key={template.id}
                                    onClick={() => handleSelectTemplate(template)}
                                    className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-500 hover:shadow-lg transition cursor-pointer"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <h3 className="font-bold text-gray-900">{template.name}</h3>
                                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                                            {template.category}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 line-clamp-4 whitespace-pre-wrap">
                                        {template.template_text}
                                    </p>
                                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                                        <Sparkles className="w-3 h-3" />
                                        <span>Click to use this template</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
