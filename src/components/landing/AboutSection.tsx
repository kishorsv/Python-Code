import React from 'react';
import { Layers, ShieldCheck, Zap } from 'lucide-react';

const PILLARS = [
  {
    icon: Zap,
    title: 'Zero-Setup Browser IDE',
    body: 'Launch directly into a multi-file Python 3.11 coding workspace with syntax highlighting, keyboard shortcuts, and automatic draft persistence.'
  },
  {
    icon: Layers,
    title: 'Unified Engineering Loop',
    body: 'Write code, format to PEP 8, generate unit tests, trace variables line by line, and compare diffs without switching tools.'
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Architecture',
    body: 'Built with React, TypeScript, Vite, and Google Gemini (@google/genai). Your workspace files, projects, and history remain under your control in browser storage.'
  }
];

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="relative border-b border-white/[0.06] bg-[#080a13] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">
              About AQENIX
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Designed for Clarity, Speed, and Python Mastery
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              Created by Kishor SV, AQENIX brings traditional developer tooling and
              Gemini AI workflows together so both learners and engineers can write,
              verify, and understand Python faster.
            </p>
            <p className="mt-3 text-sm font-medium text-slate-300">
              AQENIX — Code Smarter. Build Faster. Think Beyond.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/[0.08] bg-[#0d111d] p-5"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-blue-500/10 text-blue-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
