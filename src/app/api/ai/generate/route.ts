import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generatePosterContent } from '@/lib/openai/generate';
import type { AIGenerateRequest } from '@/types';

const schema = z.object({
  prompt: z.string().min(3),
  language: z.enum(['en', 'ta', 'nl']).optional(),
  templateCategory: z
    .enum([
      'sunday-worship',
      'prayer-meeting',
      'youth-service',
      'womens-fellowship',
      'mens-fellowship',
      'revival-meeting',
      'gospel-meeting',
      'christmas',
      'new-year',
      'easter',
      'good-friday',
      'church-anniversary',
      'thanksgiving',
      'childrens-ministry',
    ])
    .optional(),
  churchName: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.parse(body) as AIGenerateRequest;
    const result = await generatePosterContent(parsed);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate' },
      { status: 400 },
    );
  }
}
