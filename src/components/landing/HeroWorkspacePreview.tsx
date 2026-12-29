import React, { useEffect, useState } from 'react';
import { Bug, CheckCircle2, Cpu, Play, Sparkles } from 'lucide-react';
import { tokenizePythonLine } from '../../utils/pythonAnalysis';

type PreviewMode = 'execute' | 'trace' | 'optimize';

const PREVIEW_LINES = [
  'from functools import lru_cache',
  '',
  '@lru_cache(maxsize=None)',
  'def fibonacci(n: int) -> int:',
  '    if n < 2:',
  '        return n',
  '    return fibonacci(n - 1) + fibonacci(n - 2)',
  '',
  'seq = [fibonacci(i) for i in range(10)]',
  'print(f"Sequence: {seq} | Sum: {sum(seq)}")'
];

export const HeroWorkspacePreview: React.FC = () => {
  const [mode, setMode] = useState<PreviewMode>('execute');
  const [traceLine, setTraceLine] = useState(4);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || paused) return;

    const timer = window.setInterval(() => {
      setMode((prev) => {
        if (prev === 'execute') return 'trace';
        if (prev === 'trace') return 'optimize';
        return 'execute';
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (mode !== 'trace') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const traceLines = [4, 5, 7, 9, 10];
    let idx = 0;
    const stepTimer = window.setInterval(() => {
      idx = (idx + 1) % traceLines.length;
      setTraceLine(traceLines[idx]);
    }, 900);

    return () => window.clearInterval(stepTimer);
  }, [mode]);

  const handleSelectMode = (nextMode: PreviewMode) => {
    setPaused(true);
    setMode(nextMode);
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[600px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Ambient Electric Blue & Violet Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-blue-600/20 via-indigo-500/12 to-violet-600/25 blur-3xl"
      />

      {/* Top Floating Diagnostic Chip */}
      <div className="aq-float-a relative z-20 mb-3 flex items-center justify-end sm:absolute sm:-right-3 sm:-top-5 sm:mb-0">
        <div className="inline-flex items-center gap-2 rounded-xl border border-blue-400/25 bg-[#0c1120]/90 px-3.5 py-2 text-xs font-medium text-slate-200 shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80]" />
          <span className="font-mono text-[11px] text-slate-300">
            PEP 8: <strong className="text-emerald-400">100%</strong> • Complexity:{' '}
            <strong className="text-blue-300">2 (Low)</strong>
          </span>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="aq-glass-card relative z-10 overflow-hidden rounded-2xl">
        {/* Window Chrome + Interactive Mode Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.025] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/75" />
            </div>
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11.5px] font-medium text-slate-300">
              main.py
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview Workspace Modes"
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#080b14] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'execute'}
              onClick={() => handleSelectMode('execute')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === 'execute'
                  ? 'bg-blue-600/25 text-blue-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Play className="h-3 w-3" />
              <span>Run</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'trace'}
              onClick={() => handleSelectMode('trace')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === 'trace'
                  ? 'bg-violet-600/25 text-violet-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bug className="h-3 w-3" />
              <span>Trace</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'optimize'}
              onClick={() => handleSelectMode('optimize')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                mode === 'optimize'
                  ? 'bg-cyan-500/20 text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              <span>AI</span>
            </button>
          </div>
        </div>

        {/* Code Body */}
        <div className="bg-[#070a12]/90 px-3 py-4 font-mono text-[12px] leading-[1.68] sm:px-4 sm:text-[12.5px]">
          {PREVIEW_LINES.map((line, index) => {
            const lineNum = index + 1;
            const isActiveLine = mode === 'trace' && traceLine === lineNum;
            const tokens = tokenizePythonLine(line);

            return (
              <div
                key={lineNum}
                className={`flex items-center rounded-md px-2 py-[1px] transition-colors ${
                  isActiveLine
                    ? 'border-l-2 border-violet-400 bg-violet-500/15'
                    : 'border-l-2 border-transparent'
                }`}
              >
                <span className="mr-3 w-5 shrink-0 select-none text-right text-[11px] text-slate-600">
                  {isActiveLine ? (
                    <span className="text-violet-300">➔</span>
                  ) : (
                    lineNum
                  )}
                </span>
                <span className="overflow-x-auto whitespace-pre">
                  {tokens.length === 0
                    ? ' '
                    : tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={`py-tok-${tok.type}`}>
                          {tok.value}
                        </span>
                      ))}
                </span>
              </div>
            );
          })}
        </div>

        {/* Live Bottom Output Strip */}
        <div className="border-t border-white/[0.08] bg-[#0a0e19] px-4 py-3.5">
          {mode === 'execute' && (
            <div className="space-y-1.5 font-mono text-[11.5px]">
              <div className="flex items-center justify-between text-emerald-400">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  OUTCOME_OK • Python 3.11 Sandbox
                </span>
                <span className="text-slate-400">184 ms</span>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2 text-slate-200">
                Sequence: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34] | Sum: 88
              </div>
            </div>
          )}

          {mode === 'trace' && (
            <div className="space-y-1.5 font-mono text-[11.5px]">
              <div className="flex items-center justify-between text-violet-300">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Cpu className="h-3.5 w-3.5" />
                  Virtual Trace • Line {traceLine} • Scope: fibonacci()
                </span>
                <span className="text-slate-400">Local Vars</span>
              </div>
              <div className="flex flex-wrap gap-2 rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2 text-slate-300">
                <span className="rounded bg-violet-500/20 px-2 py-0.5 text-violet-200">
                  n: int = 9
                </span>
                <span className="rounded bg-blue-500/20 px-2 py-0.5 text-blue-200">
                  seq: list = [0, 1, 1, ...]
                </span>
              </div>
            </div>
          )}

          {mode === 'optimize' && (
            <div className="space-y-1.5 font-mono text-[11.5px]">
              <div className="flex items-center justify-between text-cyan-300">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  Gemini 3.6 Complexity Profile
                </span>
                <span className="text-emerald-400">O(n) Time</span>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2 text-slate-300">
                @lru_cache eliminates exponential recursion O(2^n) → O(n)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Code Snippet Card */}
      <div className="aq-float-b relative z-20 mt-3 flex justify-start sm:absolute sm:-bottom-5 sm:-left-4 sm:mt-0">
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-violet-400/25 bg-[#0c1120]/95 px-3.5 py-2 text-xs text-slate-200 shadow-[0_14px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          <span>
            AI Ready: <strong className="text-white">Explain • Fix • Test • Trace</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
