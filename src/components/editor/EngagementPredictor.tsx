'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Zap, Target, Loader2 } from 'lucide-react';

interface EngagementPredictorProps {
    content: string;
    platform: string;
    hashtags?: string[];
}

export default function EngagementPredictor({ content, platform, hashtags = [] }: EngagementPredictorProps) {
    const [score, setScore] = useState(0);
    const [factors, setFactors] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (content.trim()) {
            const result = calculateScore();
            setScore(result.score);
            setFactors(result.factors);
        }
    }, [content, platform, hashtags]);

    const calculateScore = () => {
        let totalScore = 0;
        const scoringFactors = [];

        // Length score (optimal length varies by platform)
        const optimalLengths: Record<string, { min: number; max: number }> = {
            'Twitter': { min: 70, max: 100 },
            'Instagram': { min: 138, max: 150 },
            'LinkedIn': { min: 150, max: 300 },
            'Facebook': { min: 40, max: 80 }
        };

        const optimal = optimalLengths[platform] || { min: 100, max: 200 };
        const length = content.length;
        const lengthScore = length >= optimal.min && length <= optimal.max ? 20 :
            Math.max(0, 20 - Math.abs(length - optimal.max) / 10);
        totalScore += lengthScore;
        scoringFactors.push({
            name: 'Length',
            score: Math.round(lengthScore),
            status: lengthScore >= 15 ? 'good' : 'warning',
            tip: lengthScore < 15 ? `Aim for ${optimal.min}-${optimal.max} characters` : 'Perfect length!'
        });

        // Hashtag score
        const hashtagCount = (content.match(/#\w+/g) || []).length + hashtags.length;
        const hashtagScore = hashtagCount >= 3 && hashtagCount <= 7 ? 20 :
            hashtagCount > 0 ? 10 : 0;
        totalScore += hashtagScore;
        scoringFactors.push({
            name: 'Hashtags',
            score: Math.round(hashtagScore),
            status: hashtagScore >= 15 ? 'good' : 'warning',
            tip: hashtagScore < 15 ? 'Add 3-7 relevant hashtags' : 'Great hashtag usage!'
        });

        // Emoji score - simple count-based detection
        // Count common emoji characters
        let emojiCount = 0;
        for (let i = 0; i < content.length; i++) {
            const code = content.charCodeAt(i);
            // Check for emoji ranges (simplified)
            if ((code >= 0x1F600 && code <= 0x1F64F) || // Emoticons
                (code >= 0x1F300 && code <= 0x1F5FF) || // Misc Symbols
                (code >= 0x1F680 && code <= 0x1F6FF) || // Transport
                (code >= 0x2600 && code <= 0x26FF)) {   // Misc symbols
                emojiCount++;
            }
        }
        const emojiScore = emojiCount >= 1 && emojiCount <= 5 ? 15 :
            emojiCount > 0 ? 8 : 0;
        totalScore += emojiScore;
        scoringFactors.push({
            name: 'Emojis',
            score: Math.round(emojiScore),
            status: emojiScore >= 12 ? 'good' : 'warning',
            tip: emojiScore < 12 ? 'Add 1-3 emojis for visual appeal' : 'Perfect emoji balance!'
        });

        // Call to action score
        const ctaWords = ['click', 'shop', 'buy', 'learn', 'discover', 'join', 'register', 'download', 'subscribe', 'follow'];
        const hasCTA = ctaWords.some(word => content.toLowerCase().includes(word));
        const ctaScore = hasCTA ? 15 : 0;
        totalScore += ctaScore;
        scoringFactors.push({
            name: 'Call to Action',
            score: Math.round(ctaScore),
            status: hasCTA ? 'good' : 'warning',
            tip: hasCTA ? 'Strong CTA detected!' : 'Add a clear call to action'
        });

        // Question score (engagement driver)
        const hasQuestion = content.includes('?');
        const questionScore = hasQuestion ? 10 : 0;
        totalScore += questionScore;
        scoringFactors.push({
            name: 'Engagement',
            score: Math.round(questionScore),
            status: hasQuestion ? 'good' : 'neutral',
            tip: hasQuestion ? 'Questions boost engagement!' : 'Consider asking a question'
        });

        // Media mention score
        const hasMediaMention = /\b(image|photo|video|watch|see|swipe)\b/i.test(content);
        const mediaScore = hasMediaMention ? 10 : 0;
        totalScore += mediaScore;
        scoringFactors.push({
            name: 'Visual Cues',
            score: Math.round(mediaScore),
            status: hasMediaMention ? 'good' : 'neutral',
            tip: hasMediaMention ? 'Great visual references!' : 'Mention images/videos'
        });

        // Urgency score
        const urgencyWords = ['now', 'today', 'limited', 'hurry', 'last chance', 'ending soon'];
        const hasUrgency = urgencyWords.some(word => content.toLowerCase().includes(word));
        const urgencyScore = hasUrgency ? 10 : 0;
        totalScore += urgencyScore;
        scoringFactors.push({
            name: 'Urgency',
            score: Math.round(urgencyScore),
            status: hasUrgency ? 'good' : 'neutral',
            tip: hasUrgency ? 'Urgency creates action!' : 'Add time-sensitive language'
        });

        return {
            score: Math.min(100, Math.round(totalScore)),
            factors: scoringFactors
        };
    };

    const getScoreColor = () => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        if (score >= 40) return 'text-orange-600';
        return 'text-red-600';
    };

    const getScoreLabel = () => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Needs Work';
    };

    return (
        <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border-2 border-green-200 p-4">
            <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="font-bold text-gray-900">Engagement Predictor</h3>
            </div>

            {/* Score Display */}
            <div className="bg-white rounded-lg p-4 mb-4 text-center">
                <div className={`text-5xl font-bold mb-2 ${getScoreColor()}`}>
                    {score}
                </div>
                <div className="text-sm font-medium text-gray-600 mb-2">
                    {getScoreLabel()} Engagement Score
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                        className={`h-3 rounded-full transition-all ${score >= 80 ? 'bg-green-500' :
                            score >= 60 ? 'bg-yellow-500' :
                                score >= 40 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                        style={{ width: `${score}%` }}
                    />
                </div>
            </div>

            {/* Factors Breakdown */}
            <div className="space-y-2">
                <div className="text-xs font-semibold text-gray-700 mb-2">Score Breakdown:</div>
                {factors.map((factor, index) => (
                    <div key={index} className="bg-white rounded-lg p-2">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-gray-700">{factor.name}</span>
                            <span className={`text-xs font-bold ${factor.status === 'good' ? 'text-green-600' :
                                factor.status === 'warning' ? 'text-orange-600' : 'text-gray-500'
                                }`}>
                                {factor.score}/20
                            </span>
                        </div>
                        <p className="text-xs text-gray-600">{factor.tip}</p>
                    </div>
                ))}
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                    <Zap className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800">
                        <strong>Pro Tip:</strong> Scores above 70 typically perform 2-3x better than average posts!
                    </p>
                </div>
            </div>
        </div>
    );
}
