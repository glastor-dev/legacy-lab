async function callGemini<T extends { text: string }>(body: unknown): Promise<T> {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error('Gemini request failed');
  }

  return (await response.json()) as T;
}

export const optimizeBio = async (
  currentBio: string,
  role: string,
  tone: string = 'professional'
): Promise<string> => {
  try {
    const result = await callGemini<{ text: string }>({
      action: 'optimizeBio',
      currentBio,
      role,
      tone,
    });
    return result.text || currentBio;
  } catch {
    return currentBio;
  }
};

export const suggestSkills = async (role: string): Promise<string[]> => {
  try {
    const result = await callGemini<{ text: string }>({
      action: 'suggestSkills',
      role,
    });
    return JSON.parse(result.text || '[]');
  } catch {
    return [];
  }
};

export const polishExperience = async (description: string): Promise<string> => {
  try {
    const result = await callGemini<{ text: string }>({
      action: 'polishExperience',
      description,
    });
    return result.text || description;
  } catch {
    return description;
  }
};
