import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

// Initialize Groq client
const groq = process.env.GROQ_API_KEY ? new Groq({
    apiKey: process.env.GROQ_API_KEY
}) : null;

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

// Hashtag Generation Endpoint with Groq
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { content, platform } = body;

        if (!content) {
            return NextResponse.json({ error: 'Content required' }, { status: 400 });
        }

        // If Groq is configured, use AI for better hashtags
        if (groq) {
            try {
                const completion = await groq.chat.completions.create({
                    messages: [
                        {
                            role: 'system',
                            content: `You are a social media expert specializing in ${platform || 'social media'}. Generate 8-10 relevant, trending hashtags for the given content. Return ONLY the hashtags separated by spaces, starting with #. Focus on: 1) Content-specific tags, 2) Platform trending tags, 3) Industry/niche tags. Make them engaging and likely to increase reach.`
                        },
                        {
                            role: 'user',
                            content: content
                        }
                    ],
                    model: GROQ_MODEL,
                    temperature: 0.8,
                    max_tokens: 200,
                    top_p: 1,
                    stream: false
                });

                const hashtagText = completion.choices[0]?.message?.content?.trim() || '';
                const aiHashtags = hashtagText.match(/#\w+/g) || [];

                if (aiHashtags.length > 0) {
                    return NextResponse.json({
                        hashtags: aiHashtags.slice(0, 10),
                        powered_by: 'Groq AI'
                    });
                }

            } catch (groqError: any) {
                console.error('Groq API error:', groqError);
                // Fall back to basic generation
            }
        }

        // Fallback: Basic hashtag generation
        const words = content.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter((word: string) => word.length > 4);

        const uniqueWords = Array.from(new Set(words)) as string[];

        const contentHashtags = uniqueWords
            .slice(0, 5)
            .map((word: string) => `#${word.charAt(0).toUpperCase() + word.slice(1)}`);

        const trendingByPlatform: Record<string, string[]> = {
            'Instagram': ['#InstaDaily', '#PhotoOfTheDay', '#InstaGood', '#Trending', '#Viral'],
            'Twitter': ['#Trending', '#Viral', '#MustRead', '#Breaking', '#News'],
            'LinkedIn': ['#Professional', '#Business', '#Career', '#Leadership', '#Innovation'],
            'Facebook': ['#Community', '#Share', '#Connect', '#Family', '#Friends']
        };

        const industryHashtags = [
            '#Marketing', '#DigitalMarketing', '#SocialMedia', '#ContentMarketing',
            '#Branding', '#Business', '#Entrepreneur', '#Success', '#Growth'
        ];

        const trending = trendingByPlatform[platform as string] || trendingByPlatform['Instagram'];
        const allHashtags = [
            ...contentHashtags,
            ...trending.slice(0, 3),
            ...industryHashtags.slice(0, 2)
        ];

        const uniqueHashtags = Array.from(new Set(allHashtags)).slice(0, 10);

        return NextResponse.json({
            hashtags: uniqueHashtags,
            powered_by: 'Basic Generation'
        });

    } catch (error: any) {
        console.error('Error in generate-hashtags:', error);
        return NextResponse.json({
            error: error.message || 'Failed to generate hashtags'
        }, { status: 500 });
    }
}

