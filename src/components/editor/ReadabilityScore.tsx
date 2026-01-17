'use client';

import { useState, useEffect } from 'react';
import { BookMarked, TrendingUp, AlertCircle } from 'lucide-react';

interface ReadabilityScoreProps {
    content: string;
}

export default function ReadabilityScore({ content }: ReadabilityScoreProps) {
    const [score, setScore] = useState(0);
    const [gradeLevel, setGradeLevel] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);

    useEffect(() => {
        if (content.trim()) {
            calculateReadability();
        }
    }, [content]);

    const calculateReadability = () => {
        const text = content.trim();
        if (!text) return;

        // Count sentences
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const sentenceCount = sentences.length || 1;

        // Count words
        const words = text.split(/\s+/).filter(w => w.length > 0);
        const wordCount = words.length;

        // Count syllables (simplified)
        const syllableCount = words.reduce((total, word) => {
            return total + countSyllables(word);
        }, 0);

        // Flesch Reading Ease Score
        const avgWordsPerSentence = wordCount / sentenceCount;
        const avgSyllablesPerWord = syllableCount / wordCount;

        const fleschScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
        const normalizedScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

        setScore(normalizedScore);

        // Determine grade level
        let grade = '';
        if (normalizedScore >= 90) grade = '5th Grade (Very Easy)';
        else if (normalizedScore >= 80) grade = '6th Grade (Easy)';
        else if (normalizedScore >= 70) grade = '7th Grade (Fairly Easy)';
        else if (normalizedScore >= 60) grade = '8-9th Grade (Standard)';
        else if (normalizedScore >= 50) grade = '10-12th Grade (Fairly Difficult)';
        else if (normalizedScore >= 30) grade = 'College (Difficult)';
        else grade = 'College Graduate (Very Difficult)';

        setGradeLevel(grade);

        // Generate suggestions
        const newSuggestions = [];
        if (avgWordsPerSentence > 20) {
            newSuggestions.push('Try shorter sentences (under 20 words)');
        }
        if (avgSyllablesPerWord > 2) {
            newSuggestions.push('Use simpler words with fewer syllables');
        }
        if (normalizedScore < 60) {
            newSuggestions.push('Aim for 60+ score for better readability');
        }
        if (sentences.length < 3) {
            newSuggestions.push('Add more sentences for better flow');
        }

        setSuggestions(newSuggestions);
    };

    const countSyllables = (word: string): number => {
        word = word.toLowerCase();
        if (word.length <= 3) return 1;

        word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        word = word.replace(/^y/, '');

        const syllables = word.match(/[aeiouy]{1,2}/g);
        return syllables ? syllables.length : 1;
    };

    const getScoreColor = () => {
        if (score >= 70) return 'text-green-600';
        if (score >= 50) return 'text-yellow-600';
        return 'text-orange-600';
    };

    const getScoreLabel = () => {
        if (score >= 70) return 'Easy to Read';
        if (score >= 50) return 'Moderate';
        return 'Complex';
    };

    return (
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200 p-4">
            <div className="flex items-center gap-2 mb-4">
                <BookMarked className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900">Readability Score</h3>
            </div>

            {/* Score Display */}
            <div className="bg-white rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Flesch Score</span>
                    <span className={`text-3xl font-bold ${getScoreColor()}`}>
                        {score}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div
                        className={`h-2 rounded-full transition-all ${score >= 70 ? 'bg-green-500' :
                                score >= 50 ? 'bg-yellow-500' : 'bg-orange-500'
                            }`}
                        style={{ width: `${score}%` }}
                    />
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{getScoreLabel()}</span>
                    <span className="text-gray-500">{gradeLevel}</span>
                </div>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
                <div className="space-y-2">
                    <div className="text-xs font-semibold text-gray-700 mb-2">
                        💡 Improvement Tips:
                    </div>
                    {suggestions.map((suggestion, index) => (
                        <div key={index} className="flex items-start gap-2 bg-white rounded-lg p-2">
                            <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                            <span className="text-xs text-gray-700">{suggestion}</span>
                        </div>
                    ))}
                </div>
            )}

            {suggestions.length === 0 && score > 0 && (
                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                    <p className="text-xs text-green-800">
                        ✅ Great readability! Your content is clear and easy to understand.
                    </p>
                </div>
            )}

            <div className="mt-3 text-xs text-gray-600">
                📖 Higher scores = easier to read
            </div>
        </div>
    );
}
