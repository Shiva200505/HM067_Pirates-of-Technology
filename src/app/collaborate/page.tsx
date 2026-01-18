'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Save, Users as UsersIcon, ArrowLeft, Loader2, CheckCircle, Eye, Edit3 } from 'lucide-react';
import Link from 'next/link';

// Existing components
import VersionHistory from '@/components/VersionHistory';
import ReviewPanel from '@/components/ReviewPanel';
import DeadlinePicker from '@/components/DeadlinePicker';

// New editor components
import RichTextToolbar from '@/components/editor/RichTextToolbar';
import AIAssistant from '@/components/editor/AIAssistant';
import CharacterCounter from '@/components/editor/CharacterCounter';
import HashtagGenerator from '@/components/editor/HashtagGenerator';
import TemplateLibrary from '@/components/editor/TemplateLibrary';
import EmojiPicker from '@/components/editor/EmojiPicker';
import EngagementPredictor from '@/components/editor/EngagementPredictor';
import ReadabilityScore from '@/components/editor/ReadabilityScore';

function CollaborativeEditor() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const contentId = searchParams.get('id');
    const campaignId = searchParams.get('campaignId');

    const [title, setTitle] = useState('');
    const [text, setText] = useState('');
    const [platform, setPlatform] = useState('Instagram');
    const [bannerImage, setBannerImage] = useState<string | null>(null);
    const [showAssetPicker, setShowAssetPicker] = useState(false);
    const [assets, setAssets] = useState<any[]>([]);
    const [uploadingBanner, setUploadingBanner] = useState(false);
    const [deadline, setDeadline] = useState<string | null>(null);
    const [reviewStatus, setReviewStatus] = useState('draft');
    const [reviewNotes, setReviewNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [collaborators, setCollaborators] = useState<any[]>([]);
    const [userRole, setUserRole] = useState('creator');
    const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
    const saveTimeoutRef = useRef<NodeJS.Timeout>();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Load content
    useEffect(() => {
        if (contentId) {
            loadContent();
        } else {
            setLoading(false);
        }
        detectUserRole();
    }, [contentId]);

    // Set up real-time subscription
    useEffect(() => {
        if (!contentId) return;

        const channel = supabase
            .channel(`content:${contentId}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'content',
                    filter: `id=eq.${contentId}`
                },
                (payload) => {
                    const newContent = payload.new as any;
                    setTitle(newContent.title || '');
                    setText(newContent.text || '');
                    setPlatform(newContent.platform || 'Instagram');
                    setLastSaved(new Date(newContent.updated_at));
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [contentId]);

    // Load collaborators
    useEffect(() => {
        if (campaignId) {
            loadCollaborators();
        }
    }, [campaignId]);

    const fetchAssets = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('assets')
                .select('*')
                .eq('user_id', user.id)
                .eq('type', 'image')
                .order('created_at', { ascending: false });

            if (!error && data) {
                setAssets(data);
            }
        } catch (error) {
            console.error('Error fetching assets:', error);
        }
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingBanner(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const formData = new FormData();
            formData.append('file', file);
            formData.append('userId', user.id);

            const response = await fetch('/api/assets', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                const result = await response.json();
                setBannerImage(result.asset.url);
                await fetchAssets();
            }
        } catch (error) {
            console.error('Banner upload error:', error);
        } finally {
            setUploadingBanner(false);
        }
    };

    const selectAssetAsBanner = (assetUrl: string) => {
        setBannerImage(assetUrl);
        setShowAssetPicker(false);
    };

    const detectUserRole = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // First check users table (signup role)
            const { data: userProfile } = await supabase
                .from('users')
                .select('role')
                .eq('id', user.id)
                .single();

            if (userProfile?.role) {
                setUserRole(userProfile.role.toLowerCase());
            } else {
                // Fallback: check team_members table
                const { data: teamMember } = await supabase
                    .from('team_members')
                    .select('role')
                    .eq('member_id', user.id)
                    .eq('status', 'accepted')
                    .single();

                if (teamMember?.role) {
                    setUserRole(teamMember.role.toLowerCase());
                }
            }
        } catch (error) {
            console.error('Error detecting role:', error);
        }
    };

    const loadContent = async () => {
        try {
            const response = await fetch(`/api/content?id=${contentId}`);
            const data = await response.json();

            if (data.content) {
                setTitle(data.content.title || '');
                setText(data.content.text || '');
                setPlatform(data.content.platform || 'Instagram');
                setDeadline(data.content.deadline || null);
                setReviewStatus(data.content.review_status || 'draft');
                setReviewNotes(data.content.review_notes || '');
                setLastSaved(new Date(data.content.updated_at));
            }
        } catch (error) {
            console.error('Error loading content:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadCollaborators = async () => {
        try {
            const response = await fetch(`/api/collaborators?campaignId=${campaignId}`);
            const data = await response.json();
            setCollaborators(data.collaborators || []);
        } catch (error) {
            console.error('Error loading collaborators:', error);
        }
    };

    const handleContentChange = useCallback((field: 'title' | 'text', value: string) => {
        if (field === 'title') setTitle(value);
        if (field === 'text') setText(value);

        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(() => {
            if (contentId) {
                saveContent(field === 'title' ? value : title, field === 'text' ? value : text);
            }
        }, 1500);
    }, [contentId, title, text]);

    const saveContent = async (titleToSave: string, textToSave: string) => {
        if (!contentId && !campaignId) {
            console.error('❌ No contentId or campaignId provided');
            return;
        }

        setSaving(true);
        try {
            console.log('💾 Saving content...', { contentId, campaignId, title: titleToSave, hasText: !!textToSave, hasBanner: !!bannerImage });

            if (contentId) {
                // Update existing content
                const response = await fetch('/api/content', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: contentId,
                        title: titleToSave,
                        text: textToSave,
                        platform,
                        deadline,
                        banner_image: bannerImage
                    }),
                });

                const result = await response.json();
                console.log('✅ Content updated:', result);
            } else if (campaignId) {
                // Create new content
                const response = await fetch('/api/content', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        campaignId,
                        title: titleToSave,
                        text: textToSave,
                        platform,
                        deadline,
                        banner_image: bannerImage
                    }),
                });

                const data = await response.json();
                console.log('✅ Content created:', data);

                if (data.content) {
                    // Redirect to edit the newly created content
                    router.push(`/collaborate?id=${data.content.id}&campaignId=${campaignId}`);
                }
            }
            setLastSaved(new Date());
        } catch (error) {
            console.error('❌ Error saving:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleManualSave = () => {
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }
        saveContent(title, text);
    };

    const handleFormat = (format: string) => {
        if (!textareaRef.current) return;

        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = text.substring(start, end);

        let newText = text;
        let newCursorPos = start;

        switch (format) {
            case 'bold':
                if (selectedText) {
                    newText = text.substring(0, start) + `**${selectedText}**` + text.substring(end);
                    newCursorPos = end + 4;
                } else {
                    newText = text.substring(0, start) + '****' + text.substring(end);
                    newCursorPos = start + 2;
                }
                break;

            case 'italic':
                if (selectedText) {
                    newText = text.substring(0, start) + `*${selectedText}*` + text.substring(end);
                    newCursorPos = end + 2;
                } else {
                    newText = text.substring(0, start) + '**' + text.substring(end);
                    newCursorPos = start + 1;
                }
                break;

            case 'underline':
                if (selectedText) {
                    newText = text.substring(0, start) + `__${selectedText}__` + text.substring(end);
                    newCursorPos = end + 4;
                } else {
                    newText = text.substring(0, start) + '____' + text.substring(end);
                    newCursorPos = start + 2;
                }
                break;

            case 'bullet':
                const bulletText = selectedText || 'List item';
                newText = text.substring(0, start) + `\n• ${bulletText}` + text.substring(end);
                newCursorPos = start + bulletText.length + 3;
                break;

            case 'numbered':
                const numberedText = selectedText || 'List item';
                newText = text.substring(0, start) + `\n1. ${numberedText}` + text.substring(end);
                newCursorPos = start + numberedText.length + 4;
                break;

            case 'undo':
                // Browser's native undo
                document.execCommand('undo');
                return;

            case 'redo':
                // Browser's native redo
                document.execCommand('redo');
                return;

            default:
                return;
        }

        setText(newText);
        handleContentChange('text', newText);

        // Restore cursor position
        setTimeout(() => {
            if (textareaRef.current) {
                textareaRef.current.focus();
                textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
            }
        }, 0);
    };

    const handleInsert = (type: 'hashtag' | 'mention' | 'link') => {
        if (!textareaRef.current) return;

        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = text.substring(start, end);

        let insertion = '';
        if (type === 'hashtag') insertion = `#${selectedText || 'hashtag'}`;
        else if (type === 'mention') insertion = `@${selectedText || 'mention'}`;
        else if (type === 'link') insertion = `[${selectedText || 'link text'}](url)`;

        const newText = text.substring(0, start) + insertion + text.substring(end);
        setText(newText);
        handleContentChange('text', newText);
    };

    const handleInsertHashtags = (hashtags: string) => {
        const newText = text + hashtags;
        setText(newText);
        handleContentChange('text', newText);
    };

    const handleSelectTemplate = (templateText: string) => {
        setText(templateText);
        handleContentChange('text', templateText);
    };

    const handleApplyAISuggestion = (newContent: string) => {
        setText(newContent);
        handleContentChange('text', newContent);
    };

    const handleSelectEmoji = (emoji: string) => {
        if (!textareaRef.current) return;

        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const newText = text.substring(0, start) + emoji + text.substring(start);
        setText(newText);
        handleContentChange('text', newText);

        // Move cursor after emoji
        setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start + emoji.length;
            textarea.focus();
        }, 0);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="border-b bg-white sticky top-0 z-40">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href={`/campaigns`} className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition">
                                <ArrowLeft className="w-4 h-4" />
                                <span className="text-sm">Back</span>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">Advanced Content Editor</h1>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        {userRole === 'editor' && (
                                            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg">
                                                <Eye className="w-4 h-4 text-blue-600" />
                                                <span className="text-xs font-medium text-blue-700">Review Mode</span>
                                            </div>
                                        )}
                                        {userRole !== 'editor' && (
                                            <>
                                                {lastSaved && (
                                                    <span className="text-xs text-gray-500">
                                                        Saved {lastSaved.toLocaleTimeString()}
                                                    </span>
                                                )}
                                                {saving && (
                                                    <span className="text-xs text-blue-600 flex items-center gap-1">
                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                        Saving...
                                                    </span>
                                                )}
                                            </>
                                        )}
                                        <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                                            {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {collaborators.length > 0 && (
                                <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-lg">
                                    <UsersIcon className="w-4 h-4 text-purple-600" />
                                    <span className="text-sm font-medium text-purple-900">
                                        {collaborators.length} collaborator{collaborators.length > 1 ? 's' : ''}
                                    </span>
                                </div>
                            )}

                            {/* Tab Switcher */}
                            <div className="flex bg-gray-100 rounded-lg p-1">
                                <button
                                    onClick={() => setActiveTab('edit')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-md transition ${activeTab === 'edit' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-600'
                                        }`}
                                >
                                    <Edit3 className="w-4 h-4" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => setActiveTab('preview')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-md transition ${activeTab === 'preview' ? 'bg-white shadow-sm text-purple-600' : 'text-gray-600'
                                        }`}
                                >
                                    <Eye className="w-4 h-4" />
                                    Preview
                                </button>
                            </div>

                            {userRole !== 'editor' && (
                                <button
                                    onClick={handleManualSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                                >
                                    <Save className="w-4 h-4" />
                                    Save
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Asset Picker Modal */}
                    {showAssetPicker && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 max-h-[80vh] overflow-y-auto">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-2xl font-bold text-gray-900">Choose Banner Image</h3>
                                    <button
                                        onClick={() => setShowAssetPicker(false)}
                                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                                    >
                                        ✕
                                    </button>
                                </div>

                                {assets.length === 0 ? (
                                    <div className="text-center py-12">
                                        <p className="text-gray-600 mb-4">No images in your asset library</p>
                                        <button
                                            onClick={() => setShowAssetPicker(false)}
                                            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                                        >
                                            Upload New Image
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid md:grid-cols-3 gap-4">
                                        {assets.map((asset) => (
                                            <div
                                                key={asset.id}
                                                onClick={() => selectAssetAsBanner(asset.url)}
                                                className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-purple-500 cursor-pointer transition group"
                                            >
                                                <img
                                                    src={asset.url}
                                                    alt={asset.name}
                                                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                                                />
                                                <div className="p-3 bg-gray-50">
                                                    <p className="text-sm font-medium text-gray-900 truncate">{asset.name}</p>
                                                    <p className="text-xs text-gray-500">{asset.size}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-6 py-8">
                {activeTab === 'edit' ? (
                    <div className="grid lg:grid-cols-12 gap-6">
                        {/* Left Sidebar - Quick Tools */}
                        <div className="lg:col-span-3 space-y-4">
                            <TemplateLibrary onSelectTemplate={handleSelectTemplate} />
                            <EmojiPicker onSelectEmoji={handleSelectEmoji} />
                            <AIAssistant content={text} onApplySuggestion={handleApplyAISuggestion} />
                        </div>

                        {/* Center - Main Editor */}
                        <div className="lg:col-span-6">
                            <div className="bg-white rounded-xl shadow-lg border p-6">
                                {/* Platform selector */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Platform
                                    </label>
                                    <select
                                        value={platform}
                                        onChange={(e) => setPlatform(e.target.value)}
                                        className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                                        disabled={userRole === 'editor'}
                                    >
                                        <option value="Instagram">Instagram</option>
                                        <option value="Twitter">Twitter</option>
                                        <option value="LinkedIn">LinkedIn</option>
                                        <option value="Facebook">Facebook</option>
                                    </select>
                                </div>

                                {/* Rich Text Toolbar */}
                                <RichTextToolbar onFormat={handleFormat} onInsert={handleInsert} disabled={userRole === 'editor'} />

                                {/* Title */}
                                <div className="mb-4">
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => handleContentChange('title', e.target.value)}
                                        placeholder={userRole === 'editor' ? "Content title (read-only)" : "Content title..."}
                                        className={`w-full px-4 py-3 border-2 rounded-lg outline-none transition text-lg font-semibold ${userRole === 'editor'
                                            ? 'border-blue-200 bg-blue-50/30 cursor-not-allowed'
                                            : 'border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                                            }`}
                                        readOnly={userRole === 'editor'}
                                        disabled={userRole === 'editor'}
                                    />
                                </div>

                                {/* Banner Image Upload */}
                                {userRole !== 'editor' && (
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Banner Image (Optional)
                                        </label>

                                        {bannerImage ? (
                                            <div className="relative group">
                                                <img
                                                    src={bannerImage}
                                                    alt="Banner"
                                                    className="w-full h-48 object-cover rounded-lg"
                                                />
                                                <button
                                                    onClick={() => setBannerImage(null)}
                                                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        fetchAssets();
                                                        setShowAssetPicker(true);
                                                    }}
                                                    className="flex-1 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 transition text-gray-600 hover:text-purple-600"
                                                >
                                                    📁 Choose from Assets
                                                </button>
                                                <label className="flex-1 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 transition text-gray-600 hover:text-purple-600 cursor-pointer text-center">
                                                    {uploadingBanner ? '⏳ Uploading...' : '📤 Upload New'}
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleBannerUpload}
                                                        className="hidden"
                                                        disabled={uploadingBanner}
                                                    />
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Content */}
                                <div className="mb-4">
                                    <textarea
                                        ref={textareaRef}
                                        value={text}
                                        onChange={(e) => handleContentChange('text', e.target.value)}
                                        placeholder={userRole === 'editor' ? "Content is read-only in review mode" : "Start writing your content here..."}
                                        className={`w-full h-96 px-4 py-3 border-2 rounded-lg outline-none transition resize-none font-sans ${userRole === 'editor'
                                            ? 'border-blue-200 bg-blue-50/30 cursor-not-allowed'
                                            : 'border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'
                                            }`}
                                        readOnly={userRole === 'editor'}
                                        disabled={userRole === 'editor'}
                                    />
                                </div>

                                {/* Character Counter */}
                                <CharacterCounter text={text} platform={platform} />

                                {/* Hashtag Generator */}
                                <div className="mt-4">
                                    <HashtagGenerator
                                        content={text}
                                        platform={platform}
                                        onInsertHashtags={handleInsertHashtags}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Sidebar - Role-Specific Tools */}
                        <div className="lg:col-span-3 space-y-4">
                            {/* Deadline Picker */}
                            <DeadlinePicker
                                deadline={deadline}
                                onChange={(newDeadline) => {
                                    setDeadline(newDeadline);
                                    if (contentId) {
                                        fetch('/api/content', {
                                            method: 'PUT',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ id: contentId, deadline: newDeadline })
                                        });
                                    }
                                }}
                            />

                            {/* Role-Specific Components */}
                            {userRole === 'marketer' && (
                                <EngagementPredictor content={text} platform={platform} />
                            )}

                            {userRole === 'creator' && (
                                <ReadabilityScore content={text} />
                            )}

                            {/* Review Panel */}
                            {contentId && (
                                <ReviewPanel
                                    contentId={contentId}
                                    reviewStatus={reviewStatus}
                                    reviewNotes={reviewNotes}
                                    onStatusChange={() => loadContent()}
                                />
                            )}

                            {/* Version History */}
                            {contentId && (
                                <div className="bg-white rounded-lg border-2 border-gray-200 p-4">
                                    <VersionHistory
                                        contentId={contentId}
                                        onRestore={() => loadContent()}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border p-8">
                        <div className="max-w-2xl mx-auto">
                            <div className="mb-6 pb-6 border-b">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">{title || 'Untitled'}</h2>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
                                        {platform}
                                    </span>
                                    {deadline && (
                                        <span>📅 Due: {new Date(deadline).toLocaleDateString()}</span>
                                    )}
                                </div>
                            </div>

                            {bannerImage && (
                                <img
                                    src={bannerImage}
                                    alt="Banner"
                                    className="w-full h-64 object-cover rounded-lg mb-6"
                                />
                            )}

                            <div
                                className="prose prose-purple max-w-none"
                                dangerouslySetInnerHTML={{
                                    __html: text
                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/\*(.*?)\*/g, '<em>$1</em>')
                                        .replace(/__(.*?)__/g, '<u>$1</u>')
                                        .replace(/^• (.+)$/gm, '<li>$1</li>')
                                        .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
                                        .replace(/#(\w+)/g, '<span class="text-blue-600 font-medium">#$1</span>')
                                        .replace(/@(\w+)/g, '<span class="text-purple-600 font-medium">@$1</span>')
                                        .replace(/\n/g, '<br/>')
                                }}
                            />
                            <div className="text-sm text-gray-500 mt-6">
                                Preview of how your post will appear on {platform}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

// Wrap in Suspense to handle useSearchParams
export default function CollaborativeEditorPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
            </div>
        }>
            <CollaborativeEditor />
        </Suspense>
    );
}
