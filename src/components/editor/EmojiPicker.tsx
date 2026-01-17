'use client';

import { useState } from 'react';
import { Smile, Search, X } from 'lucide-react';

interface EmojiPickerProps {
    onSelectEmoji: (emoji: string) => void;
}

export default function EmojiPicker({ onSelectEmoji }: EmojiPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [recentEmojis, setRecentEmojis] = useState<string[]>(['😊', '🎉', '❤️', '👍', '🔥']);

    const emojiCategories = {
        'Smileys': ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🥳', '😏'],
        'Gestures': ['👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤌', '🤏', '👈', '👉', '👆', '👇', '☝️', '👋', '🤚', '🖐️', '✋', '🖖', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
        'Hearts': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'],
        'Celebration': ['🎉', '🎊', '🎈', '🎁', '🎀', '🎂', '🍰', '🧁', '🎆', '🎇', '✨', '🎃', '🎄', '🎋', '🎍', '🎏', '🎐', '🎑', '🧨'],
        'Objects': ['💼', '📱', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '💾', '💿', '📀', '📷', '📸', '📹', '🎥', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏰', '⏲️', '⌛', '⏳'],
        'Symbols': ['✅', '❌', '⭐', '🌟', '💫', '✨', '💥', '💢', '💯', '🔥', '⚡', '💧', '💦', '🌈', '☀️', '⛅', '☁️', '🌙', '⭐', '🌟', '💫', '✨', '⚠️', '🚫', '✔️', '❓', '❗', '💬', '💭'],
        'Food': ['🍕', '🍔', '🍟', '🌭', '🍿', '🧈', '🍖', '🍗', '🥩', '🥓', '🍔', '🍟', '🍕', '🌮', '🌯', '🥙', '🧆', '🥚', '🍳', '🥘', '🍲', '🥣', '🥗', '🍿', '🧈', '🧂', '🥫'],
        'Nature': ['🌸', '🌺', '🌻', '🌷', '🌹', '🥀', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🌱', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻'],
        'Travel': ['✈️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛳️', '⛴️', '🚢', '🚂', '🚃', '🚄', '🚅', '🚆', '🚇', '🚈', '🚉', '🚊', '🚝', '🚞', '🚋', '🚌', '🚍', '🚎', '🚐', '🚑', '🚒', '🚓'],
        'Sports': ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼']
    };

    const allEmojis = Object.values(emojiCategories).flat();
    const filteredEmojis = searchQuery
        ? allEmojis.filter(emoji => emoji.includes(searchQuery))
        : allEmojis;

    const handleSelectEmoji = (emoji: string) => {
        onSelectEmoji(emoji);

        // Update recent emojis
        const updated = [emoji, ...recentEmojis.filter(e => e !== emoji)].slice(0, 10);
        setRecentEmojis(updated);

        setIsOpen(false);
        setSearchQuery('');
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-100 border-2 border-yellow-300 text-yellow-800 rounded-lg hover:bg-yellow-200 transition font-medium"
                title="Insert Emoji (Ctrl+E)"
            >
                <Smile className="w-5 h-5" />
                <span>Emoji</span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[600px] flex flex-col">
                {/* Header */}
                <div className="p-4 border-b flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Smile className="w-5 h-5 text-yellow-600" />
                        <h3 className="font-bold text-gray-900">Emoji Picker</h3>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Search */}
                <div className="p-4 border-b">
                    <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search emojis..."
                            className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Recent Emojis */}
                {!searchQuery && recentEmojis.length > 0 && (
                    <div className="p-4 border-b">
                        <div className="text-xs font-semibold text-gray-600 mb-2">Recently Used</div>
                        <div className="flex gap-2 flex-wrap">
                            {recentEmojis.map((emoji, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSelectEmoji(emoji)}
                                    className="text-2xl p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Emoji Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                    {searchQuery ? (
                        <div className="grid grid-cols-8 gap-2">
                            {filteredEmojis.map((emoji, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSelectEmoji(emoji)}
                                    className="text-2xl p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {Object.entries(emojiCategories).map(([category, emojis]) => (
                                <div key={category}>
                                    <div className="text-xs font-semibold text-gray-600 mb-2">{category}</div>
                                    <div className="grid grid-cols-8 gap-2">
                                        {emojis.map((emoji, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleSelectEmoji(emoji)}
                                                className="text-2xl p-2 hover:bg-gray-100 rounded-lg transition"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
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
