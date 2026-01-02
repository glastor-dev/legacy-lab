import { GoogleGenAI } from '@google/genai';

type GeminiRequestBody =
  | { action: 'optimizeBio'; currentBio: string; role: string; tone?: string }
  | { action: 'suggestSkills'; role: string }
  | { action: 'polishExperience'; description: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function handleGeminiRequest(body: unknown, apiKey: string): Promise<{ text: string }> {
  if (!isObject(body)) throw new Error('Invalid JSON body');

  const action = body.action;
  if (typeof action !== 'string') throw new Error('Missing action');

  const ai = new GoogleGenAI({ apiKey });
  const model = 'gemini-3-flash-preview';

  if (action === 'optimizeBio') {
    const currentBio = body.currentBio;
    const role = body.role;
    const tone = typeof body.tone === 'string' ? body.tone : 'professional';
    if (typeof currentBio !== 'string' || typeof role !== 'string') throw new Error('Invalid optimizeBio payload');

    const response = await ai.models.generateContent({
      model,
      contents:
        `You are a world-class copywriter for software engineers.\n` +
        `Optimize this bio for a ${role} using a ${tone} tone.\n` +
        `Original Bio: "${currentBio}".\n` +
        `Requirements: Compelling, maximum 3 sentences, focus on impact.\n` +
        `Return ONLY the optimized text.`,
    });

    return { text: response.text ?? '' };
  }

  if (action === 'suggestSkills') {
    const role = body.role;
    if (typeof role !== 'string') throw new Error('Invalid suggestSkills payload');

    const response = await ai.models.generateContent({
      model,
      contents: `Suggest 12 most relevant technical skills for a ${role}.\nReturn the result as a raw JSON array of strings.`,
      config: { responseMimeType: 'application/json' },
    });

    return { text: response.text ?? '[]' };
  }

  if (action === 'polishExperience') {
    const description = body.description;
    if (typeof description !== 'string') throw new Error('Invalid polishExperience payload');

    const response = await ai.models.generateContent({
      model,
      contents:
        `Transform the following job description into high-impact, results-driven bullet points ` +
        `using professional action verbs: "${description}".\nReturn ONLY the polished text.`,
    });

    return { text: response.text ?? '' };
  }

  // Exhaustiveness guard
  const _never: never = action as never;
  throw new Error(`Unknown action: ${_never}`);
}
