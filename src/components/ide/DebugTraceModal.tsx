import React, { useEffect, useState } from 'react';
import {
  Bug,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  Pause,
  Play,
  X
} from 'lucide-react';
import { DebugStep } from '../../types/ide';

interface DebugTraceModalProps {
  open: boolean;
  loading: boolean;
  sourceCode: string;
  steps: DebugStep[];
  onClose: () => void;
}

export const DebugTraceModal: React.FC<DebugTraceModalProps> = ({
  open,
  loading,
  sourceCode,
  steps,
  onClose
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setPlaying(false);
    }
  }, [open, steps]);

  useEffect(() => {
    if (!playing || !open || steps.length === 0) return;

    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);

    return () => window.clearInterval(timer);
  }, [playing, open, steps.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setPlaying(false);
        onClose();
        return;
      }
      if (loading || steps.length === 0) return;

      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setPlaying(false);
        setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        if (stepIdx >= steps.length - 1) {
          setStepIdx(0);
        }
        setPlaying((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading, steps.length, stepIdx, onClose]);

  if (!open) return null;

  const currentStep = steps[stepIdx];
  const lines = sourceCode.split('\n');
  const progressPct =
    steps.length > 0 ? Math.round(((stepIdx + 1) / steps.length) * 100) : 0;

  let accumulatedOutput = '';
  for (let i = 0; i <= stepIdx && i < steps.length; i++) {
    if (steps[i].output) {
      accumulatedOutput += steps[i].output;
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Python Step-by-Step Debugger"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#04060d]/85 p-3 backdrop-blur-xl sm:p-6"
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--aq-border-strong)] bg-[var(--aq-bg-elevated)] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--aq-border)] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
              <Bug className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[var(--aq-text)] sm:text-base">
                Python Step-by-Step Debugger &amp; Virtual Trace
              </h2>
              <p className="text-[11px] text-[var(--aq-text-muted)]">
                Navigate steps with Left/Right arrows, Space to auto-step, Esc to exit
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onClose();
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--aq-border)] px-3 text-xs font-semibold text-[var(--aq-text-secondary)] transition hover:bg-white/10 hover:text-[var(--aq-text)]"
          >
            <X className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
              <p className="text-sm font-medium text-[var(--aq-text-secondary)]">
                Analyzing Python script &amp; generating line-by-line virtual trace...
              </p>
            </div>
          ) : currentStep ? (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Source Trace Column */}
              <div className="flex flex-col overflow-hidden rounded-xl border border-[var(--aq-border)] bg-[#080b14] lg:col-span-6">
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-slate-400">
                    SOURCE CODE TRACE
                  </span>
                  <span className="rounded-md border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-300">
                    Scope: {currentStep.scope || '<module>'}
                  </span>
                </div>

                <div className="max-h-[460px] overflow-auto py-2 font-mono text-[12.5px] leading-[1.65]">
                  {lines.map((line, idx) => {
                    const lineNum = idx + 1;
                    const active = lineNum === currentStep.lineNumber;
                    return (
                      <div
                        key={lineNum}
                        className={`flex items-start px-3 py-0.5 ${
                          active
                            ? 'border-l-2 border-blue-400 bg-blue-500/15 text-white'
                            : 'border-l-2 border-transparent text-slate-300'
                        }`}
                      >
                        <span className="w-5 shrink-0 select-none text-blue-400">
                          {active ? '➔' : ''}
                        </span>
                        <span className="mr-3 w-7 shrink-0 select-none text-right text-slate-600">
                          {lineNum}
                        </span>
                        <span className="whitespace-pre">{line || ' '}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Inspector Column */}
              <div className="flex flex-col gap-4 lg:col-span-6">
                {/* Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={stepIdx === 0}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(0);
                      }}
                      title="First Step"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--aq-border)] bg-white/[0.04] text-[var(--aq-text)] disabled:opacity-40"
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx === 0}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx((p) => Math.max(0, p - 1));
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--aq-border)] bg-white/[0.04] px-3 text-xs font-semibold text-[var(--aq-text)] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (stepIdx >= steps.length - 1 && !playing) {
                          setStepIdx(0);
                        }
                        setPlaying((p) => !p);
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/15 px-3 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
                    >
                      {playing ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" />
                          <span>Auto Step</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx >= steps.length - 1}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx((p) => Math.min(steps.length - 1, p + 1));
                      }}
                      className="aq-primary-btn inline-flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-semibold disabled:opacity-40"
                    >
                      <span>Forward</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={stepIdx >= steps.length - 1}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(steps.length - 1);
                      }}
                      title="Last Step"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--aq-border)] bg-white/[0.04] text-[var(--aq-text)] disabled:opacity-40"
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[var(--aq-text-secondary)]">
                    Step {stepIdx + 1} of {steps.length}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Active Statement Banner */}
                <div className="rounded-xl border border-blue-400/25 bg-blue-500/[0.07] p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-blue-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-300">
                      Line {currentStep.lineNumber}
                    </span>
                    <span className="text-xs font-medium text-[var(--aq-text)]">
                      {currentStep.explanation}
                    </span>
                  </div>
                  <code className="mt-2 block overflow-x-auto rounded-lg bg-[#080b14] px-3 py-2 font-mono text-xs text-slate-200">
                    {currentStep.codeLine}
                  </code>
                </div>

                {/* Local Variables */}
                <div className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3.5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                      Local Variables State
                    </span>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-[var(--aq-text-secondary)]">
                      {currentStep.variables?.length || 0} active
                    </span>
                  </div>

                  {!currentStep.variables || currentStep.variables.length === 0 ? (
                    <p className="text-xs text-[var(--aq-text-muted)]">
                      No local variables initialized at this step.
                    </p>
                  ) : (
                    <div className="max-h-44 space-y-1.5 overflow-y-auto">
                      {currentStep.variables.map((v, i) => (
                        <div
                          key={`${v.name}-${i}`}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                            v.isChanged
                              ? 'border-blue-400/40 bg-blue-500/12 text-white'
                              : 'border-[var(--aq-border)] bg-black/20 text-[var(--aq-text-secondary)]'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="font-semibold text-blue-300">{v.name}</span>
                            <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                              {v.type}
                            </span>
                          </div>
                          <span className="truncate font-medium text-emerald-300">
                            {v.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Accumulated Stdout */}
                <div className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3.5">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                    Terminal Stdout (Accumulated)
                  </div>
                  <pre className="max-h-32 overflow-auto rounded-lg bg-[#080b14] p-3 font-mono text-xs text-slate-200">
                    {accumulatedOutput.trim() || '(no console output produced yet)'}
                  </pre>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
