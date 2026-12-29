import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Cpu,
  GraduationCap,
  Sparkles,
  Wrench
} from 'lucide-react';
import { PythonCodeBlock } from '../common/PythonCodeBlock';

interface AiDevelopmentSectionProps {
  onLaunchIde: (search?: string) => void;
}

interface AiCapability {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  summary: string;
  badge: string;
  promptPreview: string;
  outputSummary: string;
  codeSample: string;
  ideSearch: string;
}

const CAPABILITIES: AiCapability[] = [
  {
    id: 'gemini',
    icon: Cpu,
    title: 'Gemini AI Integration',
    badge: 'gemini-3.6-flash',
    summary:
      'Built directly on @google/genai with sandboxed Python codeExecution, structured JSON trace output, and Markdown-formatted engineering analysis.',
    promptPreview:
      'Estimate Pi using a Monte Carlo simulation with 50,000 points and print accuracy.',
    outputSummary:
      'Generates executable Python, runs it in Gemini codeExecution sandbox, and streams stdout + code blocks.',
    codeSample: `import math, random

def estimate_pi(samples: int = 50_000) -> float:
    inside = sum(1 for _ in range(samples)
                 if random.random()**2 + random.random()**2 <= 1.0)
    return 4.0 * inside / samples

print(f"Estimated Pi: {estimate_pi():.6f}")`,
    ideSearch: '?preset=monte-carlo-pi'
  },
  {
    id: 'explain',
    icon: BookOpen,
    title: 'Intelligent Code Explanations',
    badge: 'Explain Code',
    summary:
      'Send your active editor file to the Right AI Assistant to receive clear explanations of control flow, functions, and data structures.',
    promptPreview: 'Explain how @lru_cache optimizes fibonacci(n) in main.py.',
    outputSummary:
      'Breaks down memoization cache hits, base-case termination, and why complexity drops from exponential to linear.',
    codeSample: `from functools import lru_cache

@lru_cache(maxsize=None)
def fibonacci(n: int) -> int:
    # Base cases prevent infinite recursion
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)`,
    ideSearch: '?panel=ai'
  },
  {
    id: 'bugs',
    icon: Bug,
    title: 'Error Detection',
    badge: 'Smart Audit',
    summary:
      'Combine static PEP 8 / bare-except checks with Gemini edge-case auditing and one-click "Fix with AI" routing from the Errors tab.',
    promptPreview:
      'Find bugs and edge cases in my list parser before executing in production.',
    outputSummary:
      'Flags ZeroDivisionError risks, mutable default arguments, off-by-one slice bounds, and bare except clauses.',
    codeSample: `def safe_average(values: list[float]) -> float:
    if not values:
        raise ValueError("Cannot compute average of an empty list")
    return sum(values) / len(values)`,
    ideSearch: '?panel=ai&mode=bugs'
  },
  {
    id: 'improve',
    icon: Wrench,
    title: 'Code Improvement Suggestions',
    badge: '1-Click Apply',
    summary:
      'Run Suggest Improvements (Ctrl+I) or Performance Profile (Ctrl+Shift+P) to receive refactored Python you can apply straight to the editor.',
    promptPreview:
      'Refactor nested membership scans and report Big-O time & space impact.',
    outputSummary:
      'Replaces O(N^2) list scanning with O(1) set lookups and provides an Apply button to update the active file.',
    codeSample: `def common_elements(a: list[int], b: list[int]) -> list[int]:
    lookup = set(b)
    return sorted({item for item in a if item in lookup})`,
    ideSearch: '?panel=ai&mode=improve'
  },
  {
    id: 'learning',
    icon: GraduationCap,
    title: 'Python Learning Assistance',
    badge: 'Step Trace',
    summary:
      'Explore six algorithm presets alongside the Step-by-Step Virtual Debugger to watch every line and local variable update in real time.',
    promptPreview:
      'Trace QuickSort step by step and inspect local variable mutations at each line.',
    outputSummary:
      'Interactive trace modal highlights active lines, scope, variable changes, and accumulated stdout step by step.',
    codeSample: `def quicksort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    return (
        quicksort([x for x in arr if x < pivot])
        + [x for x in arr if x == pivot]
        + quicksort([x for x in arr if x > pivot])
    )`,
    ideSearch: '?preset=quicksort'
  }
];

export const AiDevelopmentSection: React.FC<AiDevelopmentSectionProps> = ({
  onLaunchIde
}) => {
  const [selectedId, setSelectedId] = useState<string>('gemini');
  const active = CAPABILITIES.find((c) => c.id === selectedId) || CAPABILITIES[0];

  return (
    <section
      id="ai-development"
      className="relative overflow-hidden border-b border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">
            AI-Powered Development
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Gemini Intelligence Integrated Into Every Action
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Every AI capability in AQENIX maps directly to a live workflow inside the
            IDE—no mock responses, no disconnected chat windows.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Selector List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              const isSelected = cap.id === active.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setSelectedId(cap.id)}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-blue-400/45 bg-gradient-to-r from-blue-500/12 to-violet-500/10 shadow-[0_10px_30px_rgba(37,99,235,0.12)]'
                      : 'border-white/[0.07] bg-[#0b0e18]/80 hover:border-white/15 hover:bg-[#101424]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border ${
                          isSelected
                            ? 'border-blue-400/40 bg-blue-500/20 text-blue-300'
                            : 'border-white/10 bg-white/[0.04] text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold text-white sm:text-base">
                        {cap.title}
                      </span>
                    </div>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300">
                      {cap.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 pl-12 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {cap.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Interactive Detail Window */}
          <div className="aq-glass-card overflow-hidden rounded-2xl lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-violet-400" />
                <span className="text-sm font-bold text-white">{active.title}</span>
              </div>
              <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 py-0.5 font-mono text-[11px] text-blue-300">
                {active.badge}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-white/[0.07] bg-[#080b14] p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Developer Prompt / Trigger
                </div>
                <p className="mt-1.5 font-mono text-xs text-blue-200 sm:text-[13px]">
                  &gt; {active.promptPreview}
                </p>
              </div>

              <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                  Gemini Engine Behavior
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {active.outputSummary}
                </p>
              </div>

              <PythonCodeBlock
                code={active.codeSample}
                label="Example Python Artifact"
                filename={`${active.id}_example.py`}
                compact
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-400">
                  Executed via Gemini <code className="text-slate-300">@google/genai</code>
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchIde(active.ideSearch)}
                  className="aq-primary-btn inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold sm:text-sm"
                >
                  <span>Try This Workflow in IDE</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
