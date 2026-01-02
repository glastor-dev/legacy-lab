import { handleGeminiRequest } from '../server/gemini';

type VercelRequest = {
  method?: string;
  body?: unknown;
  [key: string]: unknown;
};

type VercelResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): VercelResponse;
  json(body: unknown): void;
  [key: string]: unknown;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing GEMINI_API_KEY env var' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const result = await handleGeminiRequest(body, apiKey);
    return res.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gemini request failed';
    const status = message.startsWith('Missing ') ? 500 : 400;
    return res.status(status).json({ error: message });
  }
}
