import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const storyItemSchema = {
  type: 'object',
  properties: {
    headline: { type: 'string', description: 'Attention-grabbing social post headline' },
    hook: { type: 'string', description: 'Relatable opening hook (1-2 sentences)' },
    development: { type: 'string', description: 'Story development / scenario building tension or relatability' },
    intro: { type: 'string', description: 'Natural introduction of the product as the turning point' },
    benefits: { type: 'string', description: 'Clear customer-focused benefits transformed from features' },
    emotion: { type: 'string', description: 'Emotional connection painting the positive after-state' },
    cta: { type: 'string', description: 'Platform-appropriate closing call-to-action' },
  },
  required: ['headline', 'hook', 'development', 'intro', 'benefits', 'emotion', 'cta'],
};

app.post('/api/stories/generate', async (req: Request, res: Response) => {
  try {
    const {
      productName,
      category,
      description,
      features,
      benefits,
      targetAudience,
      sellingPrice,
      specialOffer,
      style,
      count,
      language,
      tone,
      platform,
    } = req.body ?? {};

    if (!productName || typeof productName !== 'string' || !productName.trim()) {
      res.status(400).json({ error: 'Product Name is required to generate stories.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const storyCount = Math.min(Math.max(Number(count) || 3, 1), 10);

    const languageDirective =
      language === 'Bahasa Melayu'
        ? 'Write all stories in natural, engaging Malaysian Bahasa Melayu suitable for social commerce.'
        : language === 'Manglish'
          ? 'Write all stories in natural, authentic Malaysian Manglish (conversational English blended naturally with relatable Malaysian expressions like "lah", "kan", "memang", "serius", without overdoing it).'
          : 'Write all stories in clear, engaging conversational English.';

    const prompt = `Generate ${storyCount} distinct, high-converting product sales story variations for the following product.

Product Name: ${productName.trim()}
Category: ${category || 'General'}
Description: ${description || 'N/A'}
Features: ${features || 'N/A'}
Benefits: ${benefits || 'N/A'}
Target Audience: ${targetAudience || 'Everyday consumers'}
Selling Price: ${sellingPrice || 'Not specified'}
Special Offer: ${specialOffer || 'None'}

Story Style: ${style || 'Problem to Solution'}
Platform: ${platform || 'Facebook'}
Tone: ${tone || 'Friendly'}
Language: ${language || 'English'}

Instructions:
- ${languageDirective}
- Adapt pacing, formatting, and CTA specifically for ${platform || 'Facebook'}.
- Follow the "${style || 'Problem to Solution'}" narrative framework with a "${tone || 'Friendly'}" voice.
- Each variation must have a genuinely different angle or scenario, while covering all 7 structured parts: headline, hook, development, intro, benefits, emotion, and cta.
- If sellingPrice or specialOffer are provided, weave them naturally into the intro, benefits, or cta where effective.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are an expert Malaysian and global social commerce copywriter for Panduan Hidup Digital (PHD Story Seller). You turn product specifications into deeply relatable, high-converting structured narratives.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            stories: {
              type: 'array',
              items: storyItemSchema,
            },
          },
          required: ['stories'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty response received from AI story engine.' });
      return;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.stories) || parsed.stories.length === 0) {
      res.status(502).json({ error: 'AI returned an unexpected story format. Please try again.' });
      return;
    }

    res.json({ stories: parsed.stories });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate stories.';
    console.error('Error generating stories:', err);
    res.status(500).json({ error: message });
  }
});

app.post('/api/stories/refine', async (req: Request, res: Response) => {
  try {
    const { story, productName, platform, tone, language, style, action } = req.body ?? {};
    if (!story || !action) {
      res.status(400).json({ error: 'Story content and refinement action are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const actionMap: Record<string, string> = {
      another_version: 'Create a brand-new alternative variation with a completely fresh opening scenario and angle for the same product.',
      regenerate: 'Regenerate this story with sharper hooks, vivid sensory details, and stronger emotional flow.',
      rewrite: 'Rewrite this story from a fresh storytelling perspective while keeping the core product benefits intact.',
      shorter: 'Condense every section so the entire story is punchy, fast-scrolling, and concise (roughly 40% shorter) without losing persuasion.',
      more_persuasive: 'Amplify the urgency, social proof framing, contrast, and conversion power of the hook, benefits, and closing CTA.',
    };

    const directive = actionMap[action] || 'Improve and polish this sales story.';

    const prompt = `Refine this structured sales story.
Action: ${directive}

Context:
- Product: ${productName || 'Product'}
- Platform: ${platform || 'Facebook'}
- Style: ${style || 'Problem to Solution'}
- Tone: ${tone || 'Friendly'}
- Language: ${language || 'English'}

Current Story JSON:
${JSON.stringify(story, null, 2)}

Return the refined story in the exact same 7-part JSON structure, strictly preserving the target language (${language || 'English'}).`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are an expert social commerce story editor for Panduan Hidup Digital. Refine structured sales stories cleanly in the requested language and tone.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: storyItemSchema,
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty response received from AI editor.' });
      return;
    }

    const refined = JSON.parse(raw);
    res.json({ story: refined });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to refine story.';
    console.error('Error refining story:', err);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PHD Story Seller running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
