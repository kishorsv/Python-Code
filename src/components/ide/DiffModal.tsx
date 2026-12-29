import React, { useEffect } from 'react';
import { GitCompare, X } from 'lucide-react';
import { computeLineDiff } from '../../utils/diff';

interface DiffModalProps {
  open: boolean;
  previousSnippet: string | null;
  currentSnippet: string;
  onClose: () => void;
}

export const DiffModal: React.FC<DiffModalProps> = ({
  open,
  previousSnippet,
  currentSnippet,
  onClose
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const hasPrevious = previousSnippet !== null && previousSnippet !== undefined;
  const { left, right } = hasPrevious
    ? computeLineDiff(previousSnippet, currentSnippet)
    : { left: [], right: [] };

  const removedCount = left.filter((l) => l.type === 'removed').length;
  const addedCount = right.filter((r) => r.type === 'added').length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Side-by-Side Code Comparison"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#04060d]/85 p-3 backdrop-blur-xl sm:p-6"
    >
      <div className="flex max-h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--aq-border-strong)] bg-[var(--aq-bg-elevated)] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between border-b border-[var(--aq-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
              <GitCompare className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-bold text-[var(--aq-text)] sm:text-base">
              Side-by-Side Code Comparison
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--aq-border)] px-3 text-xs font-semibold text-[var(--aq-text-secondary)] transition hover:bg-white/10 hover:text-[var(--aq-text)]"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {!hasPrevious ? (
            <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-dashed border-[var(--aq-border-strong)] p-8 text-center text-sm text-[var(--aq-text-muted)]">
              No previous execution found yet. Run a script or prompt first to compare
              differences against your active code.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-[var(--aq-border)] bg-[#080b14]">
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-200">
                    Last Executed Snippet
                  </span>
                  <span className="font-mono text-rose-400">
                    -{removedCount} line(s)
                  </span>
                </div>
                <div className="max-h-[460px] overflow-auto py-2 font-mono text-xs leading-6">
                  {left.map((row, idx) => (
                    <div
                      key={idx}
                      className={`flex px-3 ${
                        row.type === 'removed'
                          ? 'bg-rose-500/15 text-rose-200'
                          : row.type === 'empty'
                            ? 'bg-white/[0.02] text-slate-600'
                            : 'text-slate-300'
                      }`}
                    >
                      <span className="mr-3 w-7 shrink-0 select-none text-right text-slate-600">
                        {row.lineNum ?? ''}
                      </span>
                      <span className="whitespace-pre">{row.text || ' '}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[var(--aq-border)] bg-[#080b14]">
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-200">
                    Current Editor Content
                  </span>
                  <span className="font-mono text-emerald-400">
                    +{addedCount} line(s)
                  </span>
                </div>
                <div className="max-h-[460px] overflow-auto py-2 font-mono text-xs leading-6">
                  {right.map((row, idx) => (
                    <div
                      key={idx}
                      className={`flex px-3 ${
                        row.type === 'added'
                          ? 'bg-emerald-500/15 text-emerald-200'
                          : row.type === 'empty'
                            ? 'bg-white/[0.02] text-slate-600'
                            : 'text-slate-300'
                      }`}
                    >
                      <span className="mr-3 w-7 shrink-0 select-none text-right text-slate-600">
                        {row.lineNum ?? ''}
                      </span>
                      <span className="whitespace-pre">{row.text || ' '}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
