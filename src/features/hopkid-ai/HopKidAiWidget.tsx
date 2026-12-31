import React, { useEffect, useRef, useState } from 'react';
import { hopkidAiApi, type AiHistoryItem, type AiProviderName, type AiStatus } from './api';

type Message = { id: number; role: 'user' | 'assistant'; content: string; provider?: AiProviderName };

const SUGGESTIONS = [
  'Summarise this month’s online orders',
  'Which products are low on stock?',
  'How many customers do we have, and who buys the most?',
];

const PROVIDER_LABEL: Record<AiProviderName, string> = { OPENAI: 'OpenAI', GEMINI: 'Gemini', ANTHROPIC: 'Claude' };

export const HopKidAiWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [provider, setProvider] = useState<AiProviderName | ''>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || status) return;
    hopkidAiApi
      .status()
      .then((s) => setStatus(s))
      .catch((err: Error) => setStatusError(err.message));
  }, [open, status]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const configured = (Object.keys(PROVIDER_LABEL) as AiProviderName[]).filter((p) => status?.providers?.[p]?.configured);
  const activeProvider = provider || status?.primaryProvider || configured[0] || '';

  const ask = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const history: AiHistoryItem[] = messages.map((m) => ({ role: m.role, content: m.content })).slice(-12);
    const push = (m: Omit<Message, 'id'>) => setMessages((list) => [...list, { ...m, id: nextId.current++ }]);
    push({ role: 'user', content: question });
    setInput('');
    setBusy(true);
    try {
      const result = await hopkidAiApi.chat(question, history, activeProvider || undefined);
      push({ role: 'assistant', content: result.answer, provider: result.provider });
    } catch (err) {
      push({ role: 'assistant', content: (err as Error).message || 'Something went wrong. Please try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open HopKid AI"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#3BA38B] px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#2D8A74] cursor-pointer"
        >
          HopKid AI
        </button>
      )}

      {open && (
        <section
          aria-label="HopKid AI chat"
          className="fixed bottom-0 right-0 z-50 flex h-[70vh] w-full flex-col border border-slate-200 bg-white shadow-2xl sm:bottom-5 sm:right-5 sm:h-[560px] sm:w-[400px] sm:rounded-2xl"
        >
          <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">HopKid AI</h2>
              <p className="text-[11px] text-slate-500">Read-only. Answers from your store data.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close HopKid AI" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 cursor-pointer">
              ✕
            </button>
          </header>

          {configured.length > 1 && (
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2 text-xs text-slate-500">
              Model
              <select value={activeProvider} onChange={(e) => setProvider(e.target.value as AiProviderName)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs">
                {configured.map((p) => (
                  <option key={p} value={p}>{PROVIDER_LABEL[p]}</option>
                ))}
              </select>
            </div>
          )}

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {statusError && <p className="text-xs text-red-600">{statusError}</p>}
            {status && !status.available && (
              <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                HopKid AI has no provider key yet. Ask your administrator to set OPENAI_API_KEY, GEMINI_API_KEY or ANTHROPIC_API_KEY on the server.
              </p>
            )}
            {messages.length === 0 && status?.available && (
              <div className="space-y-2">
                <p className="text-xs text-slate-500">Try asking:</p>
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="block w-full rounded-xl border border-slate-200 px-3 py-2 text-left text-xs text-slate-800 hover:bg-slate-50 cursor-pointer">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => {
              const mine = m.role === 'user';
              return (
                <div key={m.id} className={mine ? 'flex justify-end' : 'flex justify-start'}>
                  <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-relaxed ${mine ? 'bg-[#3BA38B] text-white' : 'bg-slate-100 text-slate-900'}`}>
                    {m.content}
                    {!mine && m.provider && <div className="mt-1 text-[10px] text-slate-500">{PROVIDER_LABEL[m.provider]}</div>}
                  </div>
                </div>
              );
            })}
            {busy && <p className="text-xs text-slate-500">HopKid AI is thinking…</p>}
          </div>

          <form
            className="flex gap-2 border-t border-slate-200 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={2000}
              placeholder="Ask about orders, stock, customers…"
              aria-label="Message HopKid AI"
              disabled={!status?.available || busy}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#3BA38B]"
            />
            <button type="submit" disabled={!input.trim() || busy || !status?.available} className="rounded-xl bg-[#3BA38B] px-4 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">
              Send
            </button>
          </form>
        </section>
      )}
    </>
  );
};

export default HopKidAiWidget;
