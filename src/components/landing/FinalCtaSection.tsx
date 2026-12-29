import React from 'react';
import { ArrowRight, Terminal } from 'lucide-react';

interface FinalCtaSectionProps {
  onLaunchIde: (search?: string) => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onLaunchIde }) => {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="aq-glass-card relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-500/25 to-violet-600/25 blur-3xl"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
              Code Smarter. Build Faster. Think Beyond.
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Ready to Build Something Extraordinary?
            </h2>
            <p className="mt-4 text-base text-slate-300">
              Open the AQENIX Python IDE and run, trace, format, and optimize your
              code inside an intelligent browser workspace.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => onLaunchIde()}
                className="aq-primary-btn inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-xl px-7 text-sm font-semibold sm:text-base"
              >
                <Terminal className="h-4 w-4" />
                <span>Start Coding with AQENIX</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
