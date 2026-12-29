import React from 'react';
import { ArrowRight, Check, Play, Sparkles } from 'lucide-react';
import { HeroWorkspacePreview } from './HeroWorkspacePreview';

interface HeroSectionProps {
  onLaunchIde: (search?: string) => void;
}

const CAPABILITY_PILLS = [
  'Python 3.11 Sandbox',
  'Gemini 3.6 AI Assistant',
  'Virtual Step Debugger',
  'Browser-Native Workspace'
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onLaunchIde }) => {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.06] pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24"
    >
      {/* Subtle Grid & Ambient Radial Lighting */}
      <div
        aria-hidden="true"
        className="aq-grid-backdrop pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/4 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-12 h-[380px] w-[420px] rounded-full bg-violet-600/15 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero Copy */}
          <div className="aq-animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-300">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" />
              <span>Code Smarter. Build Faster. Think Beyond.</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.4rem]">
              Your Ideas Deserve a{' '}
              <span className="aq-gradient-text">Smarter Coding Environment.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Write, execute, debug, and optimize Python code with the power of
              artificial intelligence. Everything you need to build better software
              in one intelligent workspace.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onLaunchIde()}
                className="aq-primary-btn inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-semibold sm:text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Launch Python IDE</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#features"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-6 text-sm font-semibold text-slate-200 transition hover:border-blue-400/40 hover:bg-white/[0.08] hover:text-white sm:text-base"
              >
                <span>Explore Features</span>
              </a>
            </div>

            {/* Factual Capability Strip */}
            <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-white/[0.07] pt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6">
              {CAPABILITY_PILLS.map((cap) => (
                <div
                  key={cap}
                  className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 sm:text-[13px]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Animated Workspace Preview */}
          <div className="aq-animate-fade-up lg:col-span-6">
            <HeroWorkspacePreview />
          </div>
        </div>
      </div>
    </section>
  );
};
