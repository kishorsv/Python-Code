import React, { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { desc: 'Run Python script or prompt', keys: ['Ctrl / Cmd', 'Enter'] },
  { desc: 'Format code style & PEP 8', keys: ['Ctrl / Cmd', 'S'] },
  { desc: 'Launch Step Debugger / Trace', keys: ['Ctrl / Cmd', 'D'] },
  { desc: 'Suggest Code Improvements', keys: ['Ctrl / Cmd', 'I'] },
  { desc: 'Performance & Complexity Profile', keys: ['Ctrl / Cmd', 'Shift', 'P'] },
  { desc: 'Toggle Keyboard Shortcuts Modal', keys: ['Ctrl / Cmd', '/'] },
  { desc: 'Close Modals / Debugger', keys: ['Esc'] },
  { desc: 'Step Forward in Debugger', keys: ['→', 'N'] },
  { desc: 'Step Back in Debugger', keys: ['←', 'P'] },
  { desc: 'Auto Step / Pause Debugger', keys: ['Space'] }
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  open,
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#04060d]/85 p-3 backdrop-blur-xl sm:p-6"
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--aq-border-strong)] bg-[var(--aq-bg-elevated)] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between border-b border-[var(--aq-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
              <Keyboard className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-[var(--aq-text)]">
              Keyboard Shortcuts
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

        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.desc}
              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] px-3.5 py-2.5"
            >
              <span className="text-xs font-medium text-[var(--aq-text-secondary)] sm:text-[13px]">
                {item.desc}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                {item.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-md border border-[var(--aq-border-strong)] bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--aq-text)]"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--aq-border)] bg-[var(--aq-surface)] px-5 py-3 text-xs text-[var(--aq-text-muted)]">
          Shortcuts work globally across the IDE, including inside the code editor.
        </div>
      </div>
    </div>
  );
};
