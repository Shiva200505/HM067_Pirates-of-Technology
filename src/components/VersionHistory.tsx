'use client';

import { useState } from 'react';
import { History, X, RotateCcw, Clock, User } from 'lucide-react';

interface Version {
    id: string;
    version_number: number;
    title: string;
    text: string;
    platform: string;
    created_at: string;
    creator?: {
        full_name: string;
        email: string;
    };
    change_description: string;
}

interface VersionHistoryProps {
    contentId: string;
    onRestore: (versionId: string) => void;
}

export default function VersionHistory({ contentId, onRestore }: VersionHistoryProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [versions, setVersions] = useState<Version[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<Version | null>(null);

    const loadVersions = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/api/versions?contentId=${contentId}`);
            const data = await response.json();
            setVersions(data.versions || []);
        } catch (error) {
            console.error('Error loading versions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = () => {
        setIsOpen(true);
        loadVersions();
    };

    const handleRestore = async (versionId: string) => {
        if (!confirm('Are you sure you want to restore this version? Current content will be saved as a new version.')) {
            return;
        }

        try {
            const response = await fetch('/api/versions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contentId, versionId })
            });

            if (response.ok) {
                alert('Version restored successfully!');
                setIsOpen(false);
                onRestore(versionId);
            }
        } catch (error) {
            console.error('Error restoring version:', error);
            alert('Failed to restore version');
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (!isOpen) {
        return (
            <button
                onClick={handleOpen}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
                <History className="w-4 h-4" />
                Version History
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="p-6 border-b flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <History className="w-6 h-6 text-purple-600" />
                        <h2 className="text-2xl font-bold text-gray-900">Version History</h2>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden flex">
                    {/* Version List */}
                    <div className="w-1/3 border-r overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center text-gray-500">Loading versions...</div>
                        ) : versions.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">No version history yet</div>
                        ) : (
                            <div className="divide-y">
                                {versions.map((version) => (
                                    <div
                                        key={version.id}
                                        onClick={() => setSelectedVersion(version)}
                                        className={`p-4 cursor-pointer hover:bg-gray-50 transition ${selectedVersion?.id === version.id ? 'bg-purple-50 border-l-4 border-purple-600' : ''
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-semibold text-gray-900">
                                                Version {version.version_number}
                                            </span>
                                            <span className="text-xs text-gray-500">{version.platform}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                                            <Clock className="w-3 h-3" />
                                            {formatDate(version.created_at)}
                                        </div>
                                        {version.creator && (
                                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                                <User className="w-3 h-3" />
                                                {version.creator.full_name}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Version Preview */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {selectedVersion ? (
                            <div>
                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                                        {selectedVersion.title || 'Untitled'}
                                    </h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                                            Version {selectedVersion.version_number}
                                        </span>
                                        <span>{formatDate(selectedVersion.created_at)}</span>
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                    <p className="text-gray-800 whitespace-pre-wrap">
                                        {selectedVersion.text || 'No content'}
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleRestore(selectedVersion.id)}
                                    className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Restore This Version
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                Select a version to preview
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
