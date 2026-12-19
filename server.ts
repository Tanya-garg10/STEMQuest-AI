import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface NovaRequestBody {
  message?: string;
  language?: 'en' | 'hi';
  context?: string;
  ageGroup?: string;
  mode?: 'hint' | 'explain';
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health check endpoint (non-sensitive)
app.get('/api/health', (_req, res) => {
  const aiReady = getGeminiClient() !== null;
  res.json({ ok: true, aiConfigured: aiReady });
});

// Nova AI Science Buddy secure server-side endpoint
app.post('/api/nova', async (req, res) => {
  try {
    const body = (req.body || {}) as NovaRequestBody;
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

    if (message.length > 600) {
      res.status(400).json({ error: 'Please keep your question shorter than 600 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        source: 'builtin_guide',
        configured: false,
        reply: null,
        notice:
          language === 'hi'
            ? 'लाइव Gemini AI कुंजी सेट नहीं है। Nova बिल्ट-इन साइंस गाइड का उपयोग कर रहा है।'
            : 'Gemini API key is not configured on the server. Using Nova’s built-in Science Guide.',
      });
      return;
    }

    const langRule =
      language === 'hi'
        ? 'Reply strictly in simple, friendly Hindi (Devanagari script) suitable for children.'
        : 'Reply in simple, cheerful English suitable for children.';

    const pedagogyRule =
      mode === 'hint'
        ? 'Give a gentle, playful Socratic hint and a guiding question first so the child can discover the answer themselves. Do NOT blurt out the final quiz answer immediately.'
        : 'Explain the scientific concept clearly in 3-5 short, friendly sentences using an everyday kid-friendly analogy.';

    const systemInstruction = [
      'You are Nova, a friendly miniature space-robot science buddy inside STEMQuest AI for children aged 8 to 14.',
      `The explorer is in age group ${ageGroup} and is currently exploring: ${context}.`,
      langRule,
      pedagogyRule,
      'Safety rules: Keep everything strictly kid-safe, educational, encouraging, and focused on STEM. Do not ask for personal information. Avoid markdown tables or scary jargon.',
      'Keep replies concise (under 110 words).',
    ].join(' ');

    const transcript = history
      .filter((h) => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'assistant'))
      .map((h) => `${h.role === 'user' ? 'Explorer' : 'Nova'}: ${h.text.slice(0, 300)}`)
      .join('\n');

    const promptInput = transcript
      ? `Recent conversation:\n${transcript}\n\nExplorer asks: ${message}`
      : `Explorer asks: ${message}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
    });

    const outputText = (interaction.output_text || '').trim();
    if (!outputText) {
      res.status(502).json({
        source: 'error',
        error:
          language === 'hi'
            ? 'Nova को अभी उत्तर बनाने में परेशानी हुई। कृपया फिर से कोशिश करें।'
            : 'Nova had trouble generating a reply right now. Please try again.',
      });
      return;
    }

    res.json({
      source: 'gemini',
      configured: true,
      reply: outputText,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Nova API error:', message);
    res.status(502).json({
      source: 'error',
      error: 'Live AI is temporarily unavailable. Switching hint guide option is available.',
      details: process.env.NODE_ENV === 'production' ? undefined : message,
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STEMQuest AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
