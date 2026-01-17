import { NextRequest, NextResponse } from 'next/server';

interface GeneratedImage {
    url: string;
    prompt: string;
    style: string;
    revisedPrompt: string;
    timestamp: string;
}

// FREE AI Image Generation using Pollinations.ai (Flux Model)
// No API key needed, 100% reliable
async function generateWithPollinations(prompt: string, style: string, seed: number): Promise<string> {
    // Style enhancements
    const stylePrompts: Record<string, string> = {
        'photorealistic': 'photorealistic, professional photography, high detail, 4K, cinematic lighting',
        'artistic': 'artistic painting, creative illustration, vibrant colors, masterpiece',
        'modern': 'modern minimalist design, clean contemporary aesthetic, sleek',
        'vibrant': 'vibrant colorful, bright energetic colors, eye-catching, dynamic'
    };

    const styleEnhancement = stylePrompts[style] || stylePrompts['modern'];
    const enhancedPrompt = `${prompt}, ${styleEnhancement}, professional marketing visual, high quality`;

    const encodedPrompt = encodeURIComponent(enhancedPrompt);
    return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true&model=flux&enhance=true`;
}

export async function POST(req: NextRequest) {
    try {
        const { prompt, style = 'modern', count = 1 } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            );
        }

        console.log('🎨 Generating AI images with Pollinations.ai:', { prompt, style, count });

        const images: GeneratedImage[] = [];
        const numToGenerate = Math.min(count, 3);

        // Generate multiple variations in parallel
        const imagePromises = Array.from({ length: numToGenerate }).map(async (_, i) => {
            const seed = Math.floor(Math.random() * 1000000) + i;
            const variationPrompt = i === 0 ? prompt : `${prompt} (variation ${i + 1})`;
            const imageUrl = await generateWithPollinations(variationPrompt, style, seed);

            return {
                url: imageUrl,
                prompt: prompt,
                style: style,
                revisedPrompt: `${prompt} - ${style} style, variation ${i + 1}`,
                timestamp: new Date().toISOString()
            };
        });

        const generatedImages = await Promise.all(imagePromises);

        console.log(`✅ Generated ${generatedImages.length} AI images using Pollinations.ai`);

        return NextResponse.json({
            images: generatedImages,
            mode: 'pollinations-ai',
            message: 'FREE AI-generated images powered by Pollinations.ai (Flux model)',
            prompt,
            style,
            generated: generatedImages.length
        });
    } catch (error: any) {
        console.error('❌ Error generating images:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to generate images' },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    return NextResponse.json({
        status: 'AI Image Generation Ready',
        provider: 'Pollinations.ai (Flux)',
        cost: 'FREE - No API key required',
        styles: ['photorealistic', 'artistic', 'modern', 'vibrant'],
        maxImages: 3,
        size: '1024x1024',
        features: [
            'Real AI-generated images',
            '100% free and unlimited',
            'No signup required',
            'Flux diffusion model',
            'Multiple style options'
        ]
    });
}
