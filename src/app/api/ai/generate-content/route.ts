import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = process.env.GROQ_API_KEY ? new Groq({
    apiKey: process.env.GROQ_API_KEY
}) : null;

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

export async function POST(req: NextRequest) {
    try {
        const { prompt, contentType, platform, tone, length } = await req.json();

        if (!prompt) {
            return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
        }

        if (!groq) {
            return NextResponse.json({
                error: 'Groq API not configured. Please add GROQ_API_KEY to .env.local'
            }, { status: 500 });
        }

        // Build system prompt based on parameters
        const systemPrompt = buildSystemPrompt(contentType, platform, tone, length);

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model: GROQ_MODEL,
            temperature: 0.8,
            max_tokens: getMaxTokens(length),
            top_p: 0.9,
            stream: false
        });

        const generatedContent = completion.choices[0]?.message?.content?.trim() || '';

        return NextResponse.json({
            content: generatedContent,
            model: GROQ_MODEL,
            usage: completion.usage
        });

    } catch (error: any) {
        console.error('Content generation error:', error);
        return NextResponse.json({
            error: error.message || 'Failed to generate content'
        }, { status: 500 });
    }
}

function buildSystemPrompt(contentType: string, platform: string, tone: string, length: string): string {
    const basePrompt = `You are an expert marketing copywriter specializing in ${platform} content.`;

    const contentTypePrompts: Record<string, string> = {
        'product-launch': 'Create compelling product launch copy that builds excitement and highlights key features.',
        'promotional': 'Write persuasive promotional content that drives conversions and creates urgency.',
        'educational': 'Craft informative educational content that provides value and establishes authority.',
        'engagement': 'Generate engaging content that encourages interaction and builds community.',
        'announcement': 'Write clear, exciting announcement copy that captures attention.',
        'testimonial': 'Create authentic testimonial-style content that builds trust.',
        'story': 'Tell a compelling brand story that connects emotionally with the audience.',
        'tips': 'Provide actionable tips and advice in an easy-to-digest format.'
    };

    const tonePrompts: Record<string, string> = {
        'professional': 'Use a professional, authoritative tone suitable for business audiences.',
        'casual': 'Use a casual, friendly, conversational tone with appropriate emojis.',
        'enthusiastic': 'Use an enthusiastic, energetic tone that shows excitement.',
        'inspirational': 'Use an inspirational, motivational tone that uplifts the reader.',
        'humorous': 'Use a light, humorous tone while staying professional.',
        'urgent': 'Use an urgent, action-oriented tone that creates FOMO.'
    };

    const lengthPrompts: Record<string, string> = {
        'short': 'Keep it concise - 1-2 sentences maximum.',
        'medium': 'Write 3-5 sentences or a short paragraph.',
        'long': 'Write a comprehensive post with 2-3 paragraphs.'
    };

    const platformGuidelines: Record<string, string> = {
        'Instagram': 'Include relevant emojis, use line breaks for readability, and suggest 5-7 hashtags at the end.',
        'Twitter': 'Keep under 280 characters, make it punchy and engaging.',
        'LinkedIn': 'Use a professional tone, include industry insights, and format for business audience.',
        'Facebook': 'Write conversationally, encourage engagement, and make it shareable.'
    };

    return `${basePrompt}

${contentTypePrompts[contentType] || contentTypePrompts['promotional']}

${tonePrompts[tone] || tonePrompts['professional']}

${lengthPrompts[length] || lengthPrompts['medium']}

Platform Guidelines: ${platformGuidelines[platform] || platformGuidelines['Instagram']}

Return ONLY the marketing copy, no explanations or meta-commentary.`;
}

function getMaxTokens(length: string): number {
    const tokenLimits: Record<string, number> = {
        'short': 150,
        'medium': 400,
        'long': 800
    };
    return tokenLimits[length] || 400;
}
