import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
    try {
        const { prompt, platform = 'Instagram', tone = 'professional' } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;

        // Check for API key
        if (!apiKey || apiKey === 'demo' || apiKey.includes('your-')) {
            console.log('⚠️ No valid Gemini API key, using demo mode');

            return NextResponse.json({
                content: `🚀 ${prompt}\n\n${tone === 'professional' ? 'Elevate your brand with premium solutions.' : 'Join the movement and discover something amazing! 🎉'}\n\nPerfect for ${platform}.\n\n#Innovation #Marketing #Growth`,
                mode: 'demo'
            });
        }

        try {
            // Initialize Gemini with proper configuration
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash',
                generationConfig: {
                    temperature: 0.9,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 500,
                }
            });

            const fullPrompt = `You are an expert ${platform} marketing content creator. Create a ${tone} post about: "${prompt}". 

Requirements:
- Keep it concise and engaging
- Include 2-3 relevant emojis
- Add 3-5 relevant hashtags at the end
- Make it suitable for ${platform}
- Tone: ${tone}

Generate the post now:`;

            console.log('🤖 Generating content with Gemini 1.5 Flash...');

            const result = await model.generateContent(fullPrompt);
            const response = result.response;
            const generatedContent = response.text();

            console.log('✅ Content generated successfully with Gemini');

            return NextResponse.json({
                content: generatedContent,
                mode: 'gemini-1.5-flash',
                cost: 'FREE'
            });

        } catch (geminiError: any) {
            console.error('Gemini API error:', geminiError.message);

            // Intelligent fallback with template-based generation
            const fallbackContent = generateFallbackContent(prompt, platform, tone);

            return NextResponse.json({
                content: fallbackContent,
                mode: 'fallback-smart',
                note: 'Using smart fallback due to API limitations'
            });
        }

    } catch (error: any) {
        console.error('❌ Error in content generation:', error);

        return NextResponse.json({
            error: error.message || 'Failed to generate content',
            content: `✨ Discover the future with ${prompt}!\n\nStay connected for more updates.\n\n#Innovation #Marketing`,
            mode: 'error-fallback'
        }, { status: 500 });
    }
}

// Smart fallback content generator
function generateFallbackContent(prompt: string, platform: string, tone: string): string {
    const emojis = {
        Instagram: ['📸', '✨', '💫', '🎯', '🚀'],
        Twitter: ['🐦', '💡', '⚡', '🔥', '👀'],
        LinkedIn: ['💼', '📊', '🎓', '🌟', '💪'],
        Facebook: ['👍', '🎉', '💙', '🌈', '✨']
    };

    const toneStyles = {
        professional: {
            intro: ['Introducing', 'Discover', 'Elevate your experience with', 'Transform your journey with'],
            body: ['Premium quality meets innovation', 'Excellence in every detail', 'Setting new standards'],
            cta: ['Learn more', 'Explore today', 'Get started']
        },
        casual: {
            intro: ['Check this out! 🎉', 'OMG!', 'You gotta see this!', 'Exciting news!'],
            body: ['This is amazing', 'You\'re gonna love this', 'Can\'t wait to share'],
            cta: ['Try it now', 'Join the fun', 'Let\'s go']
        },
        promotional: {
            intro: ['Limited time offer!', 'Special announcement!', 'Don\'t miss out!', 'Exclusive deal!'],
            body: ['Incredible value', 'Best deal ever', 'Save big'],
            cta: ['Shop now', 'Claim your offer', 'Get yours today']
        }
    };

    const style = toneStyles[tone as keyof typeof toneStyles] || toneStyles.professional;
    const platformEmojis = emojis[platform as keyof typeof emojis] || emojis.Instagram;

    const randomIntro = style.intro[Math.floor(Math.random() * style.intro.length)];
    const randomBody = style.body[Math.floor(Math.random() * style.body.length)];
    const randomCta = style.cta[Math.floor(Math.random() * style.cta.length)];
    const randomEmoji = platformEmojis[Math.floor(Math.random() * platformEmojis.length)];

    return `${randomIntro} ${randomEmoji}

${prompt}

${randomBody}. ${randomCta}!

#Marketing #Innovation #${platform} #Growth #Success`;
}

export async function GET(req: NextRequest) {
    const hasValidKey = process.env.GEMINI_API_KEY &&
        !process.env.GEMINI_API_KEY.includes('your-');

    return NextResponse.json({
        status: 'AI Content Generation Ready',
        provider: 'Google Gemini',
        model: 'gemini-1.5-flash',
        cost: 'FREE',
        hasKey: hasValidKey,
        fallback: 'Smart template-based generation'
    });
}
