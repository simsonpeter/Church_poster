import { NextResponse } from 'next/server';
import { z } from 'zod';
import { suggestVerses } from '@/lib/openai/generate';

const schema = z.object({
  theme: z.string().min(2),
  language: z.enum(['en', 'ta', 'nl']).optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const verses = await suggestVerses(body.theme, body.language ?? 'en');
    return NextResponse.json({ verses });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to suggest verses' },
      { status: 400 },
    );
  }
}
