'use client';

import { answerHelp, helpSuggestions, searchHelp, type HelpArticle, type MeResponse } from '@glassdesk/shared';
import { ArrowRight, CircleHelp, RotateCcw, SendHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Message =
  | { id: number; from: 'person'; text: string }
  /**
   * `article` is null when nothing in the guide fits, or when the question is about something this
   * person's role can't do (`notForYou`). `others` are related answers, or common questions.
   */
  | { id: number; from: 'help'; article: HelpArticle | null; others: HelpArticle[]; notForYou?: HelpArticle | null };

function Chip({ article, onPick }: { article: HelpArticle; onPick: (a: HelpArticle) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(article)}
      className="min-h-11 rounded-full border border-border bg-surface px-3.5 py-2 text-left text-sm text-fg hover:border-primary hover:bg-primary-soft"
    >
      {article.title}
    </button>
  );
}

function Answer({ article, onOpen }: { article: HelpArticle; onOpen: () => void }) {
  return (
    <div className="space-y-2">
      <p className="font-semibold">{article.title}</p>
      <p>{article.answer}</p>
      {article.steps && (
        <ol className="list-decimal space-y-1 pl-5">
          {article.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      {article.link && (
        <Link
          href={article.link.href}
          onClick={onOpen}
          className="mt-1 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-fg hover:bg-primary-hover"
        >
          {article.link.label}
          <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

/**
 * The round help button at the bottom right of every screen. It opens a panel where staff
 * ask how to do something and get the steps from the user guide, with a link to the screen.
 * It runs in the browser on the guide built into the app: no AI service, nothing is sent anywhere.
 */
export function HelpAssistant({ me }: { me: MeResponse }) {
  const pathname = usePathname();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const nextId = useRef(1);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const person = me.actingUser ?? me.user;
  const firstName = person.name.split(' ')[0];
  const suggestions = helpSuggestions(pathname, me.permissions);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // A different person unlocking the shop iPad starts with a clean panel.
  useEffect(() => {
    setMessages([]);
    setOpen(false);
  }, [person.id]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function add(question: string, article: HelpArticle | null, others: HelpArticle[], notForYou: HelpArticle | null = null) {
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [...m, { id, from: 'person', text: question }, { id: id + 1, from: 'help', article, others, notForYou }]);
  }

  function ask(e: React.FormEvent) {
    e.preventDefault();
    const question = text.trim();
    if (!question) return;
    const found = answerHelp(question, me.permissions);
    const nothing = !found.article && !found.notForYou;
    add(question, found.article, nothing ? suggestions : found.others, found.notForYou);
    setText('');
  }

  function pick(article: HelpArticle) {
    const others = searchHelp(article.title, me.permissions)
      .map((m) => m.article)
      .filter((a) => a.id !== article.id)
      .slice(0, 2);
    add(article.title, article, others);
  }

  return (
    <div className="print:hidden">
      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="Help"
          onKeyDown={(e) => e.key === 'Escape' && close()}
          className={cn(
            // Phones: between the top bar and the help button. Larger screens: a card above the button.
            'fixed inset-x-2 top-[4.5rem] bottom-[calc(9rem+env(safe-area-inset-bottom))] z-40 flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl',
            'md:inset-x-auto md:top-auto md:right-6 md:bottom-24 md:h-[min(640px,calc(100dvh-8rem))] md:w-[400px]',
          )}
        >
          <header className="flex items-center gap-2 border-b border-border bg-primary px-4 py-2 text-primary-fg">
            <CircleHelp className="size-5 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">How to…</h2>
              <p className="text-xs opacity-85">Answers from the user guide</p>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="flex size-11 items-center justify-center rounded-lg hover:bg-white/15"
                aria-label="Start over"
                title="Start over"
              >
                <RotateCcw className="size-4" />
              </button>
            )}
            <button type="button" onClick={close} className="flex size-11 items-center justify-center rounded-lg hover:bg-white/15" aria-label="Close help">
              <X className="size-5" />
            </button>
          </header>

          <div ref={log} className="flex-1 space-y-4 overflow-y-auto bg-bg p-4 text-sm" aria-live="polite">
            <div className="space-y-3">
              <p>
                Hi {firstName}. Type a question such as <span className="font-medium">“how do I void an invoice”</span>, or pick one:
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((a) => (
                  <Chip key={a.id} article={a} onPick={pick} />
                ))}
              </div>
            </div>

            {messages.map((m) =>
              m.from === 'person' ? (
                <p key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-primary-fg">
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="max-w-[95%] space-y-3 rounded-2xl rounded-bl-sm border border-border bg-surface p-3.5" data-testid="help-answer">
                  {m.article ? (
                    <Answer article={m.article} onOpen={() => setOpen(false)} />
                  ) : m.notForYou ? (
                    <p>
                      <span className="font-medium">“{m.notForYou.title}”</span> needs access your role doesn’t have. Ask your manager or
                      the owner if it needs doing.
                    </p>
                  ) : (
                    <p>
                      I couldn’t find that in the guide. Try other words, such as the name of the screen or button, or pick one of these. If
                      you’re stuck, ask your manager.
                    </p>
                  )}
                  {m.others.length > 0 && (
                    <div className="space-y-2 border-t border-border pt-3">
                      <p className="text-xs font-medium text-muted">{m.article || m.notForYou ? 'Related' : 'Common questions'}</p>
                      <div className="flex flex-wrap gap-2">
                        {m.others.map((a) => (
                          <Chip key={a.id} article={a} onPick={pick} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <form onSubmit={ask} className="flex gap-2 border-t border-border bg-surface p-3">
            <label htmlFor={`${panelId}-q`} className="sr-only">
              Your question
            </label>
            <input
              id={`${panelId}-q`}
              ref={input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask how to do something…"
              autoComplete="off"
              enterKeyHint="send"
              className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-base outline-none focus:border-primary sm:text-sm"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-fg hover:bg-primary-hover disabled:opacity-50"
              aria-label="Ask"
            >
              <SendHorizontal className="size-5" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={button}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? 'Close help' : 'Help: ask how to do something'}
        title="Help"
        className={cn(
          'fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg ring-4 ring-surface transition-transform hover:bg-primary-hover active:scale-95',
          'md:right-6 md:bottom-6',
        )}
        data-testid="help-button"
      >
        {open ? <X className="size-6" /> : <CircleHelp className="size-7" />}
      </button>
    </div>
  );
}
