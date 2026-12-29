import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bug,
  Code2,
  Gauge,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { AiChatMessage } from '../../types/ide';
import { MarkdownRenderer } from '../common/MarkdownRenderer';

interface AiAssistantPanelProps {
  activeFilename: string;
  messages: AiChatMessage[];
  loading: boolean;
  onSendMessage: (
    prompt: string,
    mode: NonNullable<AiChatMessage['mode']>,
    includeCode: boolean
  ) => void;
  onClearChat: () => void;
  onApplyCode: (code: string) => void;
  onDebugCode: (code: string) => void;
  onRunCode: (code: string) => void;
  onClose?: () => void;
}

const QUICK_AI_ACTIONS: {
  mode: NonNullable<AiChatMessage['mode']>;
  label: string;
  prompt: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    mode: 'explain',
    label: 'Explain Code',
    prompt: 'Explain how my active Python code works step by step.',
    icon: BookOpen
  },
  {
    mode: 'bugs',
    label: 'Find Bugs',
    prompt: 'Inspect my code for syntax errors, logic bugs, and edge cases.',
    icon: Bug
  },
  {
    mode: 'improve',
    label: 'Suggest Improvements',
    prompt:
      'Suggest improvements for readability, Pythonic patterns, and reliability.',
    icon: Sparkles
  },
  {
    mode: 'profile',
    label: 'Optimize',
    prompt: 'Analyze Big-O complexity and provide a faster implementation.',
    icon: Gauge
  },
  {
    mode: 'example',
    label: 'Generate Example',
    prompt:
      'Generate a clean, well-commented Python 3.11 example demonstrating decorators and dataclasses.',
    icon: Code2
  }
];

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  activeFilename,
  messages,
  loading,
  onSendMessage,
  onClearChat,
  onApplyCode,
  onDebugCode,
  onRunCode,
  onClose
}) => {
  const [input, setInput] = useState('');
  const [includeCode, setIncludeCode] = useState(true);
  const threadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    onSendMessage(text, 'chat', includeCode);
  };

  return (
    <aside
      aria-label="Gemini AI Assistant Panel"
      className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[var(--aq-bg-elevated)]"
    >
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--aq-border)] bg-[var(--aq-surface)] px-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-blue-500/25 to-violet-500/30 text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-bold tracking-tight text-[var(--aq-text)]">
            AQENIX AI Assistant
          </span>
          <span className="rounded-md border border-blue-500/25 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
            Gemini 3.6
          </span>
        </div>

        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              title="Clear AI conversation"
              aria-label="Clear AI conversation"
              className="rounded-md p-1.5 text-[var(--aq-text-muted)] transition hover:bg-white/10 hover:text-[var(--aq-text)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close AI Assistant"
              aria-label="Close AI Assistant"
              className="rounded-md p-1.5 text-[var(--aq-text-muted)] transition hover:bg-white/10 hover:text-[var(--aq-text)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick AI Action Chips */}
      <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-[var(--aq-border)] bg-[var(--aq-bg-elevated)] p-2.5">
        {QUICK_AI_ACTIONS.map((action) => {
          const Icon = action.icon;
          const attach = action.mode !== 'example';
          return (
            <button
              key={action.mode}
              type="button"
              disabled={loading}
              onClick={() => onSendMessage(action.prompt, action.mode, attach)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-surface)] px-2.5 text-[11px] font-semibold text-[var(--aq-text-secondary)] transition hover:border-blue-400/45 hover:text-[var(--aq-text)] disabled:opacity-50"
            >
              <Icon className="h-3 w-3 text-blue-400" />
              <span>{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Conversation Thread */}
      <div ref={threadRef} className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <div className="space-y-3 py-4">
            <div className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--aq-text)]">
                <Sparkles className="h-4 w-4 text-violet-400" />
                <span>Gemini Python Pair Programmer</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--aq-text-secondary)]">
                Ask questions about{' '}
                <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-blue-300">
                  {activeFilename}
                </code>
                , uncover bugs, request code explanations, or generate runnable Python
                examples.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                Suggested Prompts
              </div>
              {[
                'Explain the time complexity of my current code.',
                'Add type hints and docstrings to my functions.',
                'Generate a Python binary search tree example with traversal.'
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => onSendMessage(sample, 'chat', includeCode)}
                  className="w-full cursor-pointer rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)]/70 p-2.5 text-left text-xs text-[var(--aq-text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--aq-text)]"
                >
                  “{sample}”
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl border p-3 ${
                msg.role === 'user'
                  ? 'ml-4 border-blue-500/30 bg-blue-500/10'
                  : msg.isError
                    ? 'border-rose-500/35 bg-rose-500/10'
                    : 'border-[var(--aq-border)] bg-[var(--aq-surface)]'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span
                  className={
                    msg.role === 'user' ? 'text-blue-300' : 'text-violet-300'
                  }
                >
                  {msg.role === 'user' ? 'You' : 'AQENIX AI'}
                  {msg.codeContextName ? ` • ${msg.codeContextName}` : ''}
                </span>
                <span className="font-mono font-normal text-[var(--aq-text-muted)]">
                  {msg.timestamp}
                </span>
              </div>

              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--aq-text)]">
                  {msg.content}
                </p>
              ) : (
                <MarkdownRenderer
                  rawMarkdown={msg.content}
                  fallbackHtml={msg.html}
                  compactCode
                  onApplyCode={onApplyCode}
                  onDebugCode={onDebugCode}
                  onRunCode={onRunCode}
                />
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-xs text-violet-200">
            <Loader2 className="h-4 w-4 animate-spin text-violet-300" />
            <span>Gemini 3.6 is analyzing {activeFilename}...</span>
          </div>
        )}
      </div>

      {/* Chat Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-[var(--aq-border)] bg-[var(--aq-surface)] p-3"
      >
        <label className="mb-2 flex cursor-pointer items-center gap-2 text-[11px] text-[var(--aq-text-secondary)]">
          <input
            type="checkbox"
            checked={includeCode}
            onChange={(e) => setIncludeCode(e.target.checked)}
            className="h-3.5 w-3.5 accent-blue-500"
          />
          <span>
            Attach active file (
            <span className="font-mono text-blue-300">{activeFilename}</span>)
          </span>
        </label>

        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask about code, bugs, optimizations, or Python examples..."
            aria-label="Ask AQENIX AI Assistant"
            className="min-h-[54px] flex-1 resize-none rounded-xl border border-[var(--aq-border)] bg-[var(--aq-bg)] px-3 py-2 text-xs text-[var(--aq-text)] placeholder:text-[var(--aq-text-muted)] focus:border-blue-400/60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message to AI Assistant"
            className="aq-primary-btn inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </aside>
  );
};
