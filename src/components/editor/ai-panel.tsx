'use client';

import { useState } from 'react';
import { IText } from 'fabric';
import { nanoid } from 'nanoid';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useEditorStore } from '@/stores/editor-store';
import { hydrateCanvas } from '@/lib/editor/load-canvas';
import type { AIGenerateResponse, Language } from '@/types';

export function AiPanel() {
  const canvas = useEditorStore((s) => s.canvas);
  const language = useEditorStore((s) => s.language);
  const setLanguage = useEditorStore((s) => s.setLanguage);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const exportCanvasJson = useEditorStore((s) => s.exportCanvasJson);
  const [prompt, setPrompt] = useState(
    'Create a modern church anniversary poster for New Jerusalem Church. Date: 9 August 2026. Time: 2:30 PM. Theme: God\'s Faithfulness.',
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIGenerateResponse | null>(null);
  const [verses, setVerses] = useState<Array<{ reference: string; text: string }>>([]);

  async function generate() {
    if (!canvas) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, language }),
      });
      const data = (await res.json()) as AIGenerateResponse;
      setResult(data);
      await hydrateCanvas(canvas, {
        width: 1080,
        height: 1350,
        backgroundColor: data.colors.background,
        backgroundImage: null,
        elements: data.suggestedElements,
      });
      pushHistory();
    } finally {
      setLoading(false);
    }
  }

  async function translateAll(target: Language) {
    if (!canvas) return;
    setLoading(true);
    try {
      const objects = canvas.getObjects();
      for (const obj of objects) {
        if (obj.type !== 'i-text' && obj.type !== 'textbox' && obj.type !== 'text') continue;
        const textObj = obj as IText;
        const res = await fetch('/api/ai/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: textObj.text,
            targetLanguage: target,
            sourceLanguage: language,
          }),
        });
        const data = await res.json();
        textObj.set({
          text: data.text,
          fontFamily: target === 'ta' ? 'Noto Sans Tamil' : textObj.fontFamily,
        });
      }
      setLanguage(target);
      canvas.requestRenderAll();
      pushHistory();
    } finally {
      setLoading(false);
    }
  }

  async function fetchVerses() {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/verses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: prompt, language }),
      });
      const data = await res.json();
      setVerses(data.verses ?? []);
    } finally {
      setLoading(false);
    }
  }

  function applyVerse(verse: { reference: string; text: string }) {
    if (!canvas) return;
    const text = new IText(`"${verse.text}"\n— ${verse.reference}`, {
      left: 540,
      top: 900,
      originX: 'center',
      fontFamily: 'Cormorant Garamond',
      fontSize: 24,
      fontStyle: 'italic',
      fill: '#E8DCC8',
      textAlign: 'center',
    });
    text.set('data', { id: nanoid(8), name: 'Bible Verse', locked: false });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
    pushHistory();
  }

  return (
    <div className="space-y-4 p-4">
      <h3 className="font-[family-name:var(--font-display)] text-lg">AI Studio</h3>
      <div>
        <Label htmlFor="prompt">Prompt</Label>
        <Textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="mt-1 min-h-[140px]"
        />
      </div>
      <Button className="w-full" onClick={generate} disabled={loading}>
        {loading ? 'Working…' : 'Generate layout'}
      </Button>

      <div>
        <Label>Translate poster</Label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {([
            ['en', 'EN'],
            ['ta', 'TA'],
            ['nl', 'NL'],
          ] as const).map(([code, label]) => (
            <Button
              key={code}
              size="sm"
              variant={language === code ? 'primary' : 'secondary'}
              onClick={() => translateAll(code)}
              disabled={loading}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={fetchVerses} disabled={loading}>
        Suggest Bible verses
      </Button>

      {verses.length > 0 && (
        <div className="space-y-2">
          {verses.map((verse) => (
            <button
              key={verse.reference}
              type="button"
              onClick={() => applyVerse(verse)}
              className="w-full rounded-xl border border-[var(--border)] p-3 text-left text-sm hover:bg-[var(--surface-2)]"
            >
              <p className="font-medium text-[var(--accent)]">{verse.reference}</p>
              <p className="mt-1 text-[var(--muted)]">{verse.text}</p>
            </button>
          ))}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-[var(--border)] p-3 text-sm">
          <p className="font-medium">{result.title}</p>
          <p className="mt-2 text-[var(--muted)]">{result.invitationText}</p>
          <div className="mt-3 flex gap-2">
            {Object.values(result.colors)
              .slice(0, 5)
              .map((color) => (
                <span
                  key={color}
                  className="h-6 w-6 rounded-full ring-1 ring-white/20"
                  style={{ background: color }}
                />
              ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className="hidden"
        onClick={() => exportCanvasJson()}
        aria-hidden
      />
    </div>
  );
}
