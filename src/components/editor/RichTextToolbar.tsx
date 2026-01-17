'use client';

import { Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon, Hash, AtSign, Undo, Redo } from 'lucide-react';
import { useState } from 'react';

interface RichTextToolbarProps {
    onFormat: (format: string) => void;
    onInsert: (type: 'hashtag' | 'mention' | 'link') => void;
    disabled?: boolean;
}

export default function RichTextToolbar({ onFormat, onInsert, disabled = false }: RichTextToolbarProps) {
    const [activeFormats, setActiveFormats] = useState<Set<string>>(new Set());

    const handleFormat = (format: string) => {
        const newFormats = new Set(activeFormats);
        if (newFormats.has(format)) {
            newFormats.delete(format);
        } else {
            newFormats.add(format);
        }
        setActiveFormats(newFormats);
        onFormat(format);
    };

    const ToolbarButton = ({ icon: Icon, label, format, onClick }: any) => (
        <button
            onClick={() => !disabled && (onClick ? onClick() : handleFormat(format))}
            disabled={disabled}
            className={`p-2 rounded transition ${disabled
                    ? 'opacity-50 cursor-not-allowed text-gray-400'
                    : activeFormats.has(format)
                        ? 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                        : 'text-gray-700 hover:bg-gray-100'
                }`}
            title={disabled ? 'Read-only mode' : label}
        >
            <Icon className="w-4 h-4" />
        </button>
    );

    return (
        <div className="bg-white border-2 border-gray-200 rounded-lg p-2 mb-4 flex items-center gap-1 flex-wrap">
            {/* Text Formatting */}
            <div className="flex items-center gap-1 pr-2 border-r border-gray-300">
                <ToolbarButton icon={Bold} label="Bold (Ctrl+B)" format="bold" />
                <ToolbarButton icon={Italic} label="Italic (Ctrl+I)" format="italic" />
                <ToolbarButton icon={Underline} label="Underline (Ctrl+U)" format="underline" />
            </div>

            {/* Lists */}
            <div className="flex items-center gap-1 px-2 border-r border-gray-300">
                <ToolbarButton icon={List} label="Bullet List" format="bullet" />
                <ToolbarButton icon={ListOrdered} label="Numbered List" format="numbered" />
            </div>

            {/* Insertions */}
            <div className="flex items-center gap-1 px-2 border-r border-gray-300">
                <ToolbarButton
                    icon={LinkIcon}
                    label="Insert Link (Ctrl+K)"
                    format="link"
                    onClick={() => onInsert('link')}
                />
                <ToolbarButton
                    icon={Hash}
                    label="Insert Hashtag"
                    format="hashtag"
                    onClick={() => onInsert('hashtag')}
                />
                <ToolbarButton
                    icon={AtSign}
                    label="Insert Mention"
                    format="mention"
                    onClick={() => onInsert('mention')}
                />
            </div>

            {/* History */}
            <div className="flex items-center gap-1 px-2">
                <ToolbarButton icon={Undo} label="Undo (Ctrl+Z)" format="undo" />
                <ToolbarButton icon={Redo} label="Redo (Ctrl+Y)" format="redo" />
            </div>

            <div className="ml-auto text-xs text-gray-500 px-2">
                💡 Use keyboard shortcuts for faster editing
            </div>
        </div>
    );
}
