import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

// Initialize Groq client
const groq = process.env.GROQ_API_KEY ? new Groq({
    apiKey: process.env.GROQ_API_KEY
}) : null;

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

// AI Content Improvement Endpoint with Groq
export async function POST(req: NextRequest) {
    try {
        const { content, action } = await req.json();

        if (!content) {
            return NextResponse.json({ error: 'Content required' }, { status: 400 });
        }

        // If Groq is configured, use AI
        if (groq) {
            try {
                const systemPrompts: Record<string, string> = {
                    improve: 'You are a professional content editor. Improve the following marketing content by fixing grammar, enhancing clarity, and making it more engaging. Keep the same general length and tone. Return ONLY the improved content, no explanations.',
                    shorten: 'You are a content editor. Shorten the following content to about 70% of its original length while keeping the key message. Return ONLY the shortened content, no explanations.',
                    expand: 'You are a content writer. Expand the following content by adding relevant details, examples, or elaboration. Make it about 30% longer. Return ONLY the expanded content, no explanations.',
                    professional: 'You are a business communication expert. Rewrite the following content in a professional, formal business tone. Remove casual language and emojis. Return ONLY the professional version, no explanations.',
                    casual: 'You are a social media expert. Rewrite the following content in a casual, friendly, conversational tone. Add appropriate emojis if suitable. Return ONLY the casual version, no explanations.'
                };

                const systemPrompt = systemPrompts[action] || systemPrompts.improve;

                const completion = await groq.chat.completions.create({
                    messages: [
                        {
                            role: 'system',
                            content: systemPrompt
                        },
                        {
                            role: 'user',
                            content: content
                        }
                    ],
                    model: GROQ_MODEL,
                    temperature: 0.7,
                    max_tokens: 1024,
                    top_p: 1,
                    stream: false
                });

                const improved = completion.choices[0]?.message?.content?.trim() || content;

                return NextResponse.json({
                    improved,
                    model: GROQ_MODEL,
                    powered_by: 'Groq'
                });

            } catch (groqError: any) {
                console.error('Groq API error:', groqError);
                // Fall back to basic improvements if Groq fails
            }
        }

        // Fallback: Basic improvements without AI
        let improved = content;

        switch (action) {
            case 'improve':
                improved = content
                    .replace(/\s+/g, ' ')
                    .replace(/\s([.,!?])/g, '$1')
                    .trim();
                improved = improved.charAt(0).toUpperCase() + improved.slice(1);
                break;

            case 'shorten':
                const sentences = content.split(/[.!?]+/).filter((s: string) => s.trim());
                improved = sentences.slice(0, Math.ceil(sentences.length * 0.7)).join('. ') + '.';
                break;

            case 'expand':
                improved = content + '\n\nThis creates additional value and engagement for our audience, helping to build stronger connections and drive meaningful results.';
                break;

            case 'professional':
                improved = content
                    .replace(/!/g, '.')
                    .replace(/😊|😃|🎉|❤️|🔥/g, '')
                    .replace(/\b(awesome|cool|amazing)\b/gi, 'excellent')
                    .replace(/\b(hey|hi)\b/gi, 'Hello');
                break;

            case 'casual':
                improved = content.replace(/\.$/, '! 😊');
                if (!improved.includes('!')) {
                    improved = improved.replace(/\.$/, '!');
                }
                break;

            default:
                improved = content;
        }

        return NextResponse.json({
            improved,
            powered_by: 'Fallback'
        });

    } catch (error: any) {
        console.error('Error in improve-content:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
