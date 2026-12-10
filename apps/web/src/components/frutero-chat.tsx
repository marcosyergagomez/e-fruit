/**
 * Floating "El Frutero" chat widget (Phase 2). Callers: root layout.
 * Streams SSE from POST /chat; never calls Gemini from the browser.
 */
'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import {
  streamFruteroChat,
  type ChatCitation,
  type ChatStreamEvent,
} from '@/lib/api';
import { useLocale } from '@/components/locale-provider';

type UiMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: ChatCitation[];
};

export function FruteroChat() {
  const { t } = useLocale();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'thinking' | 'tools' | 'answering' | null>(null);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, busy, status]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  function statusLabel(): string {
    if (status === 'thinking') return t.fruteroStatusThinking;
    if (status === 'tools') return t.fruteroStatusTools;
    if (status === 'answering') return t.fruteroStatusAnswering;
    return t.fruteroStatusThinking;
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setBusy(true);
    setStatus('thinking');

    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamFruteroChat(
        history.map((m) => ({ role: m.role, content: m.content })),
        (event: ChatStreamEvent) => {
          if (event.type === 'status') {
            setStatus(event.status);
          } else if (event.type === 'citations') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, citations: event.items } : m,
              ),
            );
          } else if (event.type === 'token') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + event.text } : m,
              ),
            );
          } else if (event.type === 'error') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content || event.message || t.fruteroError }
                  : m,
              ),
            );
          }
        },
        controller.signal,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : t.fruteroError;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: m.content || message } : m,
        ),
      );
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open ? (
        <section
          className="pointer-events-auto flex h-[min(28rem,70vh)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-[color:var(--background)] shadow-xl ring-1 ring-[color:var(--foreground)]/10"
          aria-labelledby={titleId}
        >
          <header className="flex items-center gap-3 bg-[color:var(--accent)] px-3 py-2.5 text-white">
            <Image
              src="/frutero.jpg"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-white/40"
            />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="font-[family-name:var(--font-display)] text-lg leading-tight">
                {t.fruteroName}
              </h2>
              <p className="truncate text-xs text-white/85">{t.fruteroSubtitle}</p>
            </div>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm text-white/90 hover:bg-white/15"
              onClick={() => setOpen(false)}
              aria-label={t.fruteroClose}
            >
              ✕
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-3 text-sm">
            {messages.length === 0 ? (
              <p className="text-[color:var(--muted)]">{t.fruteroWelcome}</p>
            ) : null}
            {messages.map((m) => (
              <div key={m.id} className="space-y-1">
                <div
                  className={
                    m.role === 'user'
                      ? 'ml-8 rounded-xl bg-[color:var(--accent)]/15 px-3 py-2 text-[color:var(--foreground)]'
                      : 'mr-4 rounded-xl bg-white/80 px-3 py-2 text-[color:var(--foreground)] ring-1 ring-[color:var(--foreground)]/8'
                  }
                >
                  {m.content ||
                    (busy && m.role === 'assistant' ? (
                      <span className="text-[color:var(--muted)]">{statusLabel()}</span>
                    ) : (
                      ''
                    ))}
                </div>
                {m.citations?.length ? (
                  <p className="mr-4 text-[11px] text-[color:var(--muted)]">
                    {t.fruteroCitations}:{' '}
                    {m.citations.map((c) => c.title).join(' · ')}
                  </p>
                ) : null}
              </div>
            ))}
          </div>

          <form
            className="flex gap-2 border-t border-[color:var(--foreground)]/10 bg-white/50 p-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <label className="sr-only" htmlFor="frutero-input">
              {t.fruteroPlaceholder}
            </label>
            <input
              id="frutero-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.fruteroPlaceholder}
              disabled={busy}
              className="min-w-0 flex-1 rounded-lg border border-[color:var(--foreground)]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[color:var(--accent)]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-lg bg-[color:var(--accent)] px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {t.fruteroSend}
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        className="pointer-events-auto flex items-center gap-2 rounded-full bg-[color:var(--accent)] py-2 pl-2 pr-4 text-white shadow-lg ring-1 ring-[color:var(--foreground)]/10 transition hover:brightness-105"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
      >
        <Image
          src="/frutero.jpg"
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 rounded-full object-cover"
          priority
        />
        <span className="font-[family-name:var(--font-display)] text-base">{t.fruteroName}</span>
      </button>
    </div>
  );
}
