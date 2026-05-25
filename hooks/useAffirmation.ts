import { useState, useCallback } from 'react';
import { Mood, LifeArea } from '@/contexts/AppContext';
import { AFFIRMATION_LIBRARY } from '@/lib/affirmations';

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || '';
const MOOD_DESCS: Record<Mood, string> = {
  calm:      'peaceful, serene, and deeply at ease with myself',
  motivated: 'energized, driven, and powerfully ready to take action',
  grateful:  'profoundly thankful, appreciative, and overflowing with abundance',
  healing:   'recovering gently, nurturing myself, and slowly finding wholeness',
  confident: 'powerful, radiant, self-assured, and completely capable',
  hopeful:   'optimistic, forward-looking, and full of beautiful possibility',
};
const AREA_DESCS: Record<LifeArea, string> = {
  love:       'romantic love, deep relationships, and meaningful human connection',
  career:     'career success, professional purpose, and fulfilling work',
  health:     'physical health, vitality, body confidence, and well-being',
  wealth:     'financial abundance, prosperity, security, and generosity',
  growth:     'personal development, self-discovery, wisdom, and becoming my best self',
  creativity: 'creative expression, artistic freedom, imagination, and authentic voice',
};

function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2,8)}`; }

function getFallback(mood: Mood, area: LifeArea, exclude: string[]): string {
  const pool = AFFIRMATION_LIBRARY[mood][area];
  const available = pool.filter(t => !exclude.includes(t));
  const source = available.length > 0 ? available : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export interface AffirmationResult {
  id: string;
  text: string;
  mood: Mood;
  lifeArea: LifeArea;
  isAI: boolean;
}

export function useAffirmation() {
  const [result, setResult] = useState<AffirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (
    mood: Mood,
    area: LifeArea,
    shownTexts: string[] = [],
  ) => {
    setLoading(true);
    setError(null);

    // Try AI first
    if (API_KEY) {
      try {
        const avoid = shownTexts.length > 0
          ? `\n\nDo NOT use or closely echo any of these:\n${shownTexts.slice(-8).map(t => `• ${t}`).join('\n')}`
          : '';

        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': API_KEY,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 120,
            system: `You write powerful, poetic "I am" affirmations. Rules:
• Always begin with "I am", "I have", "I attract", "I carry", "I radiate", "I hold", or "I embrace"
• 10–22 words — complete, lyrical, emotionally resonant
• Specific and evocative, never vague or generic
• Avoid all clichés: "I am enough", "I am worthy", "I am beautiful" — go deeper
• The affirmation should feel like a gift the person will want to carry all day
• Respond with ONLY the affirmation. No quotes, no punctuation at end except a period.`,
            messages: [{
              role: 'user',
              content: `Write one affirmation for someone feeling ${MOOD_DESCS[mood]}, focused on ${AREA_DESCS[area]}.${avoid}`
            }],
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data.content?.[0]?.text?.trim();
          if (text && text.length > 10) {
            setResult({ id: uid(), text, mood, lifeArea: area, isAI: true });
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        // Fall through to fallback
      }
    }

    // Fallback to library
    const text = getFallback(mood, area, shownTexts);
    setResult({ id: uid(), text, mood, lifeArea: area, isAI: false });
    setLoading(false);
  }, []);

  return { result, loading, error, generate };
}
