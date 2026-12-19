import { GoogleGenAI } from '@google/genai';

interface ReqLike {
  method?: string;
  body?: {
    message?: string;
    language?: 'en' | 'hi';
    context?: string;
    ageGroup?: string;
    mode?: 'hint' | 'explain';
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  };
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (payload: unknown) => void;
}

/**
 * Vercel Serverless Function handler for /api/nova.
 * Uses GEMINI_API_KEY exclusively on the server side.
 */
export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = req.body || {};
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const language = body.language === 'hi' ? 'hi' : 'en';
  const ageGroup = typeof body.ageGroup === 'string' ? body.ageGroup : '11-12';
  const context = typeof body.context === 'string' ? body.context : 'General STEM';
  const mode = body.mode === 'explain' ? 'explain' : 'hint';
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

  if (!message) {
    res.status(400).json({ error: 'Please ask Nova a science question first.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    res.status(200).json({
      source: 'builtin_guide',
      configured: false,
      reply: null,
      notice:
        language === 'hi'
          ? 'लाइव Gemini AI कुंजी सेट नहीं है। Nova बिल्ट-इन साइंस गाइड का उपयोग कर रहा है।'
          : 'Gemini API key is not configured. Using Nova’s built-in Science Guide.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction = [
      'You are Nova, a friendly space-robot science buddy in STEMQuest AI for kids aged 8 to 14.',
      `Explorer age group: ${ageGroup}. Current topic: ${context}.`,
      language === 'hi'
        ? 'Reply in simple, friendly Hindi (Devanagari script).'
        : 'Reply in simple, friendly English.',
      mode === 'hint'
        ? 'Give a gentle Socratic hint and a guiding question instead of immediately giving the final answer.'
        : 'Explain clearly in 3-5 short sentences with an everyday analogy.',
      'Keep content strictly kid-safe and educational. Under 110 words.',
    ].join(' ');

    const transcript = history
      .filter((h) => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'assistant'))
      .map((h) => `${h.role === 'user' ? 'Explorer' : 'Nova'}: ${h.text.slice(0, 300)}`)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: transcript ? `${transcript}\n\nExplorer asks: ${message}` : `Explorer asks: ${message}`,
      system_instruction: systemInstruction,
      store: false,
      generation_config: { thinking_level: 'low' },
    });

    const outputText = (interaction.output_text || '').trim();
    if (!outputText) {
      res.status(502).json({ error: 'Nova could not generate a reply.' });
      return;
    }

    res.status(200).json({ source: 'gemini', configured: true, reply: outputText });
  } catch {
    res.status(502).json({ error: 'Live AI is temporarily unavailable.' });
  }
}
