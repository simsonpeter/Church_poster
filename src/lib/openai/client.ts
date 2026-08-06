import OpenAI from 'openai';

export function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key || key.includes('your-openai')) return null;
  return new OpenAI({ apiKey: key });
}
