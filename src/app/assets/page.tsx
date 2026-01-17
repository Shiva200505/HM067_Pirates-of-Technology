'use client';

import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Filter, Image as ImageIcon, Video, FileText, Download, Sparkles, ArrowLeft, X, Upload, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AssetsPage() {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showAIModal, setShowAIModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [generating, setGenerating] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiStyle, setAiStyle] = useState('modern');
    const [generatedImages, setGeneratedImages] = useState<any[]>([]);
    const [userRole, setUserRole] = useState('creator');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        detectUserRole();
        fetchAssets();
    }, []);

    const detectUserRole = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data: userProfile } = await supabase
                .from('users')
                .select('role')
                .eq('id', user.id)
                .single();

            if (userProfile?.role) {
                setUserRole(userProfile.role.toLowerCase());
            }
        } catch (error) {
            console.error('Error detecting role:', error);
        }
    };

    const fetchAssets = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setError('Please login to view assets');
                setLoading(false);
                return;
            }

            const { data, error: fetchError } = await supabase
                .from('assets')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (fetchError) throw fetchError;

            setAssets(data || []);
        } catch (err: any) {
            console.error('Error fetching assets:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setUploadError('');

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                setUploadError('You must be logged in to upload assets');
                return;
            }

            console.log('📤 Starting upload:', file.name, file.size, file.type);

            const formData = new FormData();
            formData.append('file', file);
            formData.append('userId', user.id);

            const response = await fetch('/api/assets', {
                method: 'POST',
                body: formData,
            });

            console.log('📥 Response status:', response.status);

            const result = await response.json();
            console.log('📦 Response data:', result);

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed');
            }

            console.log('✅ Upload successful!');

            // Refresh assets list
            await fetchAssets();
            setShowUploadModal(false);

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err: any) {
            console.error('❌ Upload error:', err);
            setUploadError(err.message || 'Failed to upload asset');
        } finally {
            setUploading(false);
        }
    };

    const handleAIGenerate = async () => {
        if (!aiPrompt.trim()) {
            setUploadError('Please enter a description for the image');
            return;
        }

        setGenerating(true);
        setUploadError('');

        try {
            const response = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: aiPrompt,
                    style: aiStyle,
                    count: 3
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate images');
            }

            setGeneratedImages(data.images || []);
        } catch (err: any) {
            console.error('Generation error:', err);
            setUploadError(err.message || 'Failed to generate images');
        } finally {
            setGenerating(false);
        }
    };

    const saveGeneratedImage = async (imageUrl: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // In production, download image and upload to Supabase Storage
            // For demo, save metadata only
            const { data, error } = await supabase
                .from('assets')
                .insert([{
                    user_id: user.id,
                    name: `AI-Generated-${Date.now()}.png`,
                    type: 'image',
                    size: '1024x1024',
                    url: imageUrl
                }])
                .select()
                .single();

            if (error) throw error;

            await fetchAssets();
            setShowAIModal(false);
            setGeneratedImages([]);
            setAiPrompt('');
        } catch (err: any) {
            console.error('Save error:', err);
            alert('Error saving image: ' + err.message);
        }
    };

    const handleDownload = async (asset: any) => {
        try {
            if (!asset.url) {
                alert('No download URL available');
                return;
            }

            console.log('📥 Downloading asset:', asset.name, asset.url);

            // Fetch the file
            const response = await fetch(asset.url);
            if (!response.ok) throw new Error('Download failed');

            // Get the blob
            const blob = await response.blob();

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = asset.name || 'download';
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            console.log('✅ Download complete');
        } catch (err: any) {
            console.error('❌ Download error:', err);
            alert('Error downloading asset: ' + err.message);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'image': return <ImageIcon className="w-5 h-5 text-blue-600" />;
            case 'video': return <Video className="w-5 h-5 text-purple-600" />;
            case 'document': return <FileText className="w-5 h-5 text-green-600" />;
            default: return <FileText className="w-5 h-5 text-gray-600" />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* No Access for Editors */}
            {userRole === 'editor' ? (
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                    <div className="text-center max-w-md mx-auto p-8">
                        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">Access Restricted</h2>
                        <p className="text-gray-600 mb-6">
                            Editors do not have access to the Asset Library. This feature is only available to Marketers and Creators.
                        </p>
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            ) : (
                <>
                    {/* Header */}
                    <header className="border-b bg-white sticky top-0 z-50">
                        <div className="container mx-auto px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-purple-600 transition mb-2">
                                        <ArrowLeft className="w-4 h-4" />
                                        <span className="text-sm">Back to Dashboard</span>
                                    </Link>
                                    <h1 className="text-2xl font-bold text-gray-900">Asset Library</h1>
                                    <p className="text-gray-600 mt-1">Manage all your campaign assets in one place</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowAIModal(true)}
                                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition"
                                    >
                                        <Sparkles className="w-5 h-5" />
                                        AI Generate
                                    </button>
                                    <button
                                        onClick={() => setShowUploadModal(true)}
                                        className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-md"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Upload Asset
                                    </button>
                                </div>
                            </div>
                        </div>
                    </header>

                    <main className="container mx-auto px-6 py-8">
                        {/* Filters */}
                        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 flex items-center gap-4">
                            <div className="flex-1 relative">
                                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search assets..."
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-200 focus:border-purple-500 outline-none"
                                />
                            </div>
                            <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 transition">
                                <Filter className="w-5 h-5 text-gray-600" />
                                <span className="text-gray-700">Filter</span>
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="grid md:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-xl shadow-sm border">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-600 text-sm">Total Assets</span>
                                    <Sparkles className="w-5 h-5 text-purple-600" />
                                </div>
                                <div className="text-3xl font-bold text-gray-900">{assets.length}</div>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-600 text-sm">Images</span>
                                    <ImageIcon className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="text-3xl font-bold text-gray-900">
                                    {assets.filter(a => a.type === 'image').length}
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-600 text-sm">Videos</span>
                                    <Video className="w-5 h-5 text-purple-600" />
                                </div>
                                <div className="text-3xl font-bold text-gray-900">
                                    {assets.filter(a => a.type === 'video').length}
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-600 text-sm">Documents</span>
                                    <FileText className="w-5 h-5 text-green-600" />
                                </div>
                                <div className="text-3xl font-bold text-gray-900">
                                    {assets.filter(a => a.type === 'document').length}
                                </div>
                            </div>
                        </div>

                        {/* Assets Grid */}
                        <div className="bg-white rounded-xl shadow-sm border p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Assets</h3>

                            {loading ? (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                                    <span className="ml-3 text-gray-600">Loading assets...</span>
                                </div>
                            ) : error ? (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                                    <p className="text-red-600">{error}</p>
                                </div>
                            ) : assets.length === 0 ? (
                                <div className="text-center py-12">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No assets yet</h4>
                                    <p className="text-gray-600 mb-6">Upload your first asset to get started!</p>
                                    <button
                                        onClick={() => setShowUploadModal(true)}
                                        className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                                    >
                                        <Upload className="w-5 h-5" />
                                        Upload Asset
                                    </button>
                                </div>
                            ) : (
                                <div className="grid md:grid-cols-4 gap-6">
                                    {assets.map((asset) => (
                                        <div key={asset.id} className="border rounded-lg overflow-hidden hover:shadow-md transition cursor-pointer group">
                                            {/* Image Preview */}
                                            <div className="w-full aspect-square bg-gray-100 relative overflow-hidden">
                                                {asset.type === 'image' && asset.url ? (
                                                    <img
                                                        src={asset.url}
                                                        alt={asset.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                                                        {getIcon(asset.type)}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Asset Info */}
                                            <div className="p-4">
                                                <h4 className="font-semibold text-gray-900 truncate mb-1 group-hover:text-purple-600 transition">
                                                    {asset.name}
                                                </h4>
                                                <div className="text-sm text-gray-600 space-y-1">
                                                    <p>{asset.size}</p>
                                                    <p>Uploaded {new Date(asset.created_at).toLocaleDateString()}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleDownload(asset)}
                                                    className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 border rounded-lg text-sm hover:bg-gray-50 transition"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Download
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Upload Modal */}
                        {showUploadModal && (
                            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-2xl font-bold text-gray-900">Upload Asset</h3>
                                        <button
                                            onClick={() => setShowUploadModal(false)}
                                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                                        >
                                            <X className="w-5 h-5 text-gray-600" />
                                        </button>
                                    </div>

                                    {uploadError && (
                                        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                            {uploadError}
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition">
                                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                            <p className="text-gray-700 font-semibold mb-2">Choose a file to upload</p>
                                            <p className="text-sm text-gray-500 mb-4">PNG, JPG, PDF, MP4 up to 50MB</p>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                onChange={handleFileUpload}
                                                accept="image/*,video/*,.pdf,.doc,.docx"
                                                className="hidden"
                                                id="file-upload"
                                                disabled={uploading}
                                            />
                                            <label
                                                htmlFor="file-upload"
                                                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition cursor-pointer disabled:opacity-50"
                                            >
                                                {uploading ? (
                                                    <>
                                                        <Loader2 className="w-5 h-5 animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus className="w-5 h-5" />
                                                        Select File
                                                    </>
                                                )}
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* AI Generation Modal */}
                        {showAIModal && (
                            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                                                <Sparkles className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-gray-900">AI Image Generation</h3>
                                                <p className="text-sm text-gray-600">Powered by Pollinations.ai - FREE unlimited AI images</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setShowAIModal(false);
                                                setGeneratedImages([]);
                                                setAiPrompt('');
                                                setUploadError('');
                                            }}
                                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                                        >
                                            <X className="w-5 h-5 text-gray-600" />
                                        </button>
                                    </div>

                                    {uploadError && (
                                        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                            {uploadError}
                                        </div>
                                    )}

                                    <div className="space-y-6">
                                        {/* Input Section */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Describe your image
                                            </label>
                                            <textarea
                                                value={aiPrompt}
                                                onChange={(e) => setAiPrompt(e.target.value)}
                                                placeholder="Example: Modern social media post for a coffee shop, vibrant colors, professional photography style, high quality..."
                                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition resize-none h-24"
                                                disabled={generating}
                                            />
                                        </div>

                                        {/* Style Selection */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Art Style
                                            </label>
                                            <div className="grid grid-cols-4 gap-3">
                                                {['photorealistic', 'artistic', 'modern', 'vibrant'].map((style) => (
                                                    <button
                                                        key={style}
                                                        onClick={() => setAiStyle(style)}
                                                        className={`px-4 py-3 rounded-lg border-2 font-medium transition capitalize ${aiStyle === style
                                                            ? 'border-purple-600 bg-purple-50 text-purple-900'
                                                            : 'border-gray-200 hover:border-purple-300'
                                                            }`}
                                                        disabled={generating}
                                                    >
                                                        {style}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Generate Button */}
                                        <button
                                            onClick={handleAIGenerate}
                                            disabled={generating || !aiPrompt.trim()}
                                            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition disabled:opacity-50 font-medium"
                                        >
                                            {generating ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                    Generating AI images (FREE)...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-5 h-5" />
                                                    Generate Images
                                                </>
                                            )}
                                        </button>

                                        {/* Generated Images */}
                                        {generatedImages.length > 0 && (
                                            <div>
                                                <h4 className="font-semibold text-gray-900 mb-4">Generated Images</h4>
                                                <div className="grid md:grid-cols-3 gap-4">
                                                    {generatedImages.map((image, index) => (
                                                        <div key={index} className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-purple-400 transition">
                                                            <img
                                                                src={image.url}
                                                                alt={`Generated ${index + 1}`}
                                                                className="w-full aspect-square object-cover"
                                                            />
                                                            <div className="p-3 bg-gray-50">
                                                                <button
                                                                    onClick={() => saveGeneratedImage(image.url)}
                                                                    className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm font-medium"
                                                                >
                                                                    Save to Library
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Info */}
                                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                                            <p className="text-sm text-blue-900">
                                                <strong>💡 Demo Mode:</strong> Using high-quality placeholder images for hackathon demo.
                                                In production, this would use DALL-E 3 API to generate unique, custom marketing visuals based on your prompts.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </main>
                </>
            )}
        </div>
    );
}
