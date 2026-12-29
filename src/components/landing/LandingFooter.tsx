import React from 'react';
import { ExternalLink } from 'lucide-react';
import { AqenixLogo } from '../common/AqenixLogo';
import { GitHubIcon } from '../common/GitHubIcon';

interface LandingFooterProps {
  onLaunchIde: (search?: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ onLaunchIde }) => {
  return (
    <footer className="border-t border-white/[0.08] bg-[#05060a] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <AqenixLogo subtitle="AI-Powered Python Development Environment" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Code Smarter. Build Faster. Think Beyond. Write, execute, debug,
              and optimize Python 3.11 code in one unified workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Product
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onLaunchIde()}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Python IDE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onLaunchIde('?sidebar=snippets')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Code Snippets
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onLaunchIde('?sidebar=history')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Execution History
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onLaunchIde('?panel=ai')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    AI Assistant
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Features
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#features" className="transition hover:text-white">
                    All Capabilities
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-white">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#ai-development" className="transition hover:text-white">
                    Gemini Engine
                  </a>
                </li>
                <li>
                  <a href="#about" className="transition hover:text-white">
                    About AQENIX
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Resources
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href="https://github.com/kishorsv/Python-Code#readme"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <span>Documentation</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/kishorsv/Python-Code"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} AQENIX. Built by Kishor SV.</p>
          <p className="font-mono text-slate-500">
            Python 3.11 • Gemini AI Sandbox
          </p>
        </div>
      </div>
    </footer>
  );
};
