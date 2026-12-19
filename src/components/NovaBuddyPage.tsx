import React, { useEffect, useRef, useState } from 'react';
import { Info, Loader2, Send, Sparkles, HelpCircle, BookOpen } from 'lucide-react';
import { ASSETS, getBuiltinNovaReply } from '../data/content';
import { ExplorerProfile, Language, NovaMessage } from '../types';
import { SafeImage } from './AvatarArt';

interface NovaBuddyPageProps {
  language: Language;
  profile: ExplorerProfile | null;
  initialQuestion?: string;
  onClearInitialQuestion?: () => void;
  contextLabel?: string;
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  // Matches **bold**, __bold__, `code`, or *italic* safely as React nodes
  const tokenRegex = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      return (
        <strong key={key} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[12px] text-violet-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    // Strip any stray unmatched double asterisks
    return <React.Fragment key={key}>{part.replace(/\*\*/g, '')}</React.Fragment>;
  });
}

function FormattedNovaMessage({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Bullet list block (- , * , • )
    if (/^([-*•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*•])\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-5 space-y-1">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, `li-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list block (1. )
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal pl-5 space-y-1">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item, `oli-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Markdown heading (## / ###)
    if (/^#{1,4}\s+/.test(trimmed)) {
      const heading = trimmed.replace(/^#{1,4}\s+/, '');
      blocks.push(
        <p key={`h-${i}`} className="font-display font-bold text-slate-900">
          {renderInlineMarkdown(heading, `h-${i}`)}
        </p>
      );
      i++;
      continue;
    }

    // Regular paragraph line
    blocks.push(
      <p key={`p-${i}`}>{renderInlineMarkdown(trimmed, `p-${i}`)}</p>
    );
    i++;
  }

  return <div className="space-y-2">{blocks}</div>;
}

export const NovaBuddyPage: React.FC<NovaBuddyPageProps> = ({
  language,
  profile,
  initialQuestion,
  onClearInitialQuestion,
  contextLabel = 'STEMQuest AI Labs',
}) => {
  const hi = language === 'hi';
  const [mode, setMode] = useState<'hint' | 'explain'>('hint');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiStatusNotice, setAiStatusNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<NovaMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: hi
        ? `नमस्ते ${profile?.nickname || 'खोजी'}! मैं Nova हूँ, तुम्हारा विज्ञान मित्र। मुझसे सर्किट, गुरुत्वाकर्षण या रॉकेट के बारे में कोई भी सवाल पूछो—मैं मज़ेदार संकेत दूँगा!`
        : `Hi ${profile?.nickname || 'Explorer'}! I’m Nova, your friendly space-robot science buddy. Ask me anything about circuits, gravity, or rockets—I can give you clues or simple explanations!`,
      source: 'builtin_guide',
      timestamp: new Date().toISOString(),
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: NovaMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/nova', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          context: contextLabel,
          ageGroup: profile?.ageGroup || '11-12',
          mode,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();

      if (response.ok && data.source === 'gemini' && data.reply) {
        setAiStatusNotice(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            source: 'gemini',
            timestamp: new Date().toISOString(),
          },
        ]);
      } else {
        // Transparently use built-in Science Guide when server Gemini key isn't set or returns offline notice
        const builtinText = getBuiltinNovaReply(trimmed, language, mode, contextLabel);
        const noticeText =
          data.notice ||
          (hi
            ? 'लाइव Gemini AI उपलब्ध नहीं है — Nova बिल्ट-इन साइंस गाइड का उपयोग कर रहा है।'
            : 'Live Gemini AI is not configured — using Nova’s built-in Science Guide.');
        setAiStatusNotice(noticeText);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: builtinText,
            source: 'builtin_guide',
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      const builtinText = getBuiltinNovaReply(trimmed, language, mode, contextLabel);
      setAiStatusNotice(
        hi
          ? 'सर्वर से संपर्क नहीं हो पाया — Nova ऑफलाइन साइंस गाइड सक्रिय है।'
          : 'Could not reach live AI server — Nova’s built-in Science Guide is active.'
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: builtinText,
          source: 'builtin_guide',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true });
      });
    }
  };

  useEffect(() => {
    if (initialQuestion) {
      sendMessage(initialQuestion);
      onClearInitialQuestion?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const starters = hi
    ? [
        'स्विच खोलने पर बल्ब क्यों बुझ जाता है?',
        'चंद्रमा पर गेंद धीरे क्यों गिरती है?',
        'रॉकेट ऊपर कैसे उड़ता है?',
        'तांबा और रबर में क्या अंतर है?',
      ]
    : [
        'Why does a bulb only glow in a closed circuit?',
        'Why do objects fall slower on the Moon?',
        'How does thrust lift a heavy rocket?',
        'What is the difference between a conductor and an insulator?',
      ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-violet-200 shadow-sm shrink-0">
            <SafeImage src={ASSETS.novaMascot} alt="Nova AI science buddy" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-semibold text-sky-700">
              {hi ? 'आपका सुरक्षित AI विज्ञान मित्र' : 'Kid-Safe AI Science Buddy'}
            </p>
            <h1 className="font-display font-bold text-3xl text-slate-900">
              {hi ? 'Nova से पूछें' : 'Meet Nova'}
            </h1>
          </div>
        </div>

        {/* Hint vs Explain Toggle */}
        <div className="inline-flex p-1.5 rounded-2xl bg-slate-200/70 gap-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('hint')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap ${
              mode === 'hint' ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>{hi ? 'संकेत मोड' : 'Hint Mode'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('explain')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap ${
              mode === 'explain' ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{hi ? 'व्याख्या मोड' : 'Explain Mode'}</span>
          </button>
        </div>
      </div>

      {aiStatusNotice && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <span>{aiStatusNotice}</span>
        </div>
      )}

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[460px] max-h-[68vh]">
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 border border-violet-100">
                  <SafeImage src={ASSETS.novaMascot} alt="Nova" className="w-full h-full object-cover" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-violet-700 text-white rounded-tr-sm'
                    : 'bg-slate-100 text-slate-900 rounded-tl-sm'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <FormattedNovaMessage text={msg.text} />
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}
                {msg.role === 'assistant' && msg.source === 'gemini' && (
                  <div className="mt-1.5 text-[11px] font-medium text-violet-700 inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Gemini AI</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
              <span>{hi ? 'Nova सोच रहा है...' : 'Nova is thinking...'}</span>
            </div>
          )}
        </div>

        {/* Starter questions */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-2">
          {starters.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendMessage(s)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-violet-400 text-xs font-medium text-slate-700 cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
        >
          <label htmlFor="nova-input" className="sr-only">
            Ask Nova a science question
          </label>
          <input
            ref={inputRef}
            id="nova-input"
            type="text"
            maxLength={500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              hi
                ? 'यहाँ अपना विज्ञान प्रश्न लिखें...'
                : 'Ask a science question about circuits, gravity, or rockets...'
            }
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 focus:border-violet-600 text-sm text-slate-900"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-2xl bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{hi ? 'भेजें' : 'Ask'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
