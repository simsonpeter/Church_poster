import { NextResponse } from 'next/server';
import { z } from 'zod';
import { translateText } from '@/lib/openai/generate';

const schema = z.object({
  text: z.string().min(1),
  targetLanguage: z.enum(['en', 'ta', 'nl']),
  sourceLanguage: z.enum(['en', 'ta', 'nl']).optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const text = await translateText(
      body.text,
      body.targetLanguage,
      body.sourceLanguage ?? 'en',
    );
    return NextResponse.json({ text });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to translate' },
      { status: 400 },
    );
  }
}
