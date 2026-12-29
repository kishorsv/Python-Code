import React from 'react';
import { Code2, PlayCircle, Sparkles } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: Code2,
    title: '01 — Write Your Code',
    description:
      'Write Python 3.11 inside the syntax-highlighted multi-file editor or enter a plain-English task. Live static analysis measures LOC, SLOC, functions, classes, and cyclomatic complexity as you type.'
  },
  {
    number: '02',
    icon: Sparkles,
    title: '02 — Let AI Assist You',
    description:
      'Use the Gemini 3.6 Assistant to explain logic, uncover bugs, format code to PEP 8, generate unit tests, profile Big-O complexity, or build a step-by-step virtual execution trace.'
  },
  {
    number: '03',
    icon: PlayCircle,
    title: '03 — Execute and Improve',
    description:
      'Run scripts inside the sandboxed Python runtime, inspect structured stdout and error logs, compare side-by-side diffs against past runs, save projects, and share reproducible snippet URLs.'
  }
];

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="relative border-b border-white/[0.06] bg-[#080a13] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-400">
            Workflow
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            From Idea to Verified Python in Three Steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            A streamlined engineering loop combining an interactive editor, Gemini AI
            analysis, and sandbox execution without context switching.
          </p>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Desktop Connecting Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-10 right-10 top-12 hidden h-px bg-gradient-to-r from-blue-500/30 via-violet-500/40 to-blue-500/30 lg:block"
          />

          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-white/[0.08] bg-[#0d111d] p-7 transition hover:border-violet-400/35"
              >
                <div className="flex items-center justify-between">
                  <div className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-blue-400/30 bg-[#10162a] text-blue-300 shadow-[0_0_24px_rgba(59,130,246,0.2)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-2xl font-extrabold tracking-tight text-white/15">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold tracking-tight text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
