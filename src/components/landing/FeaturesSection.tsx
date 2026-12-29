import React from 'react';
import {
  ArrowUpRight,
  Bug,
  Cpu,
  FlaskConical,
  FolderCode,
  Gauge,
  History,
  Play,
  Sparkles,
  Wand2
} from 'lucide-react';

interface FeaturesSectionProps {
  onLaunchIde: (search?: string) => void;
}

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI Code Assistant',
    tag: 'Gemini 3.6',
    description:
      'Ask contextual questions about your active Python file, generate runnable examples, explain algorithms, and apply AI refactors directly.',
    ideQuery: '?panel=ai',
    accent: 'from-blue-500/20 to-violet-500/20 text-blue-300'
  },
  {
    icon: Play,
    title: 'Intelligent Python Execution',
    tag: 'Ctrl+Enter',
    description:
      'Run Python 3.11 scripts or natural-language prompts inside the Gemini sandboxed code execution environment with live stdout and stderr output.',
    ideQuery: '?tab=output',
    accent: 'from-emerald-500/20 to-blue-500/20 text-emerald-300'
  },
  {
    icon: Bug,
    title: 'Smart Debugging',
    tag: 'Bug Finder',
    description:
      'Spot syntax issues, unhandled edge cases, and bare exceptions before runtime, then route execution errors directly to AI for fixes.',
    ideQuery: '?panel=ai&mode=bugs',
    accent: 'from-rose-500/20 to-violet-500/20 text-rose-300'
  },
  {
    icon: Cpu,
    title: 'Virtual Code Tracing',
    tag: 'Ctrl+D',
    description:
      'Step line by line through Python execution with a live local variables inspector, active scope tracker, auto-play, and accumulated stdout.',
    ideQuery: '?action=debug',
    accent: 'from-violet-500/20 to-indigo-500/20 text-violet-300'
  },
  {
    icon: Wand2,
    title: 'PEP 8 Code Formatter',
    tag: 'Ctrl+S',
    description:
      'Reformat indentation, spacing, quotes, and Pythonic style rules automatically via Gemini while keeping behavior cleanly aligned.',
    ideQuery: '',
    accent: 'from-cyan-500/20 to-blue-500/20 text-cyan-300'
  },
  {
    icon: FlaskConical,
    title: 'Unit Testing',
    tag: 'unittest',
    description:
      'Generate comprehensive Python unit test suites covering typical cases, boundaries, and exceptions—and execute them in the sandbox.',
    ideQuery: '?tab=tests',
    accent: 'from-purple-500/20 to-blue-500/20 text-purple-300'
  },
  {
    icon: Gauge,
    title: 'Code Optimization',
    tag: 'Ctrl+Shift+P',
    description:
      'Monitor real-time LOC, SLOC, and cyclomatic complexity alongside Gemini-powered Big-O time and space bottleneck profiling.',
    ideQuery: '?panel=ai&mode=profile',
    accent: 'from-amber-500/20 to-blue-500/20 text-amber-300'
  },
  {
    icon: History,
    title: 'Execution History',
    tag: 'Diff Ready',
    description:
      'Persist recent runs automatically, restore previous scripts with one click, and inspect side-by-side line diffs against your current code.',
    ideQuery: '?sidebar=history',
    accent: 'from-sky-500/20 to-indigo-500/20 text-sky-300'
  },
  {
    icon: FolderCode,
    title: 'Code Snippet Management',
    tag: 'Shareable',
    description:
      'Organize multi-file workspaces, save reusable snippets and projects locally, export .py files, and generate expiring Base64 share links.',
    ideQuery: '?sidebar=snippets',
    accent: 'from-indigo-500/20 to-violet-500/20 text-indigo-300'
  }
];

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ onLaunchIde }) => {
  return (
    <section
      id="features"
      className="relative border-b border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">
            Platform Capabilities
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Everything Required for Modern Python Engineering
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Nine integrated workflows inside one focused browser workspace—engineered
            for clarity from your first script to performance profiling.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0b0e18]/85 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-400/35 hover:bg-[#101526] hover:shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br ${feature.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] font-medium text-slate-400">
                      {feature.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold tracking-tight text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => onLaunchIde(feature.ideQuery)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-400 transition group-hover:text-blue-300"
                  >
                    <span>Open in IDE</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
