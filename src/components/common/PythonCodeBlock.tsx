import React, { useState } from 'react';
import { Bug, Check, Copy, Download, Play, Replace } from 'lucide-react';
import { copyTextToClipboard, downloadPythonFile } from '../../utils/fileActions';
import { tokenizePythonLine } from '../../utils/pythonAnalysis';

interface PythonCodeBlockProps {
  code: string;
  label?: string;
  filename?: string;
  compact?: boolean;
  onApply?: (code: string) => void;
  onDebug?: (code: string) => void;
  onRun?: (code: string) => void;
}

export const PythonCodeBlock: React.FC<PythonCodeBlockProps> = ({
  code,
  label = 'PYTHON',
  filename = 'snippet.py',
  compact = false,
  onApply,
  onDebug,
  onRun
}) => {
  const [copied, setCopied] = useState(false);

  const lines = code.replace(/\n$/, '').split('\n');

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="my-2.5 overflow-hidden rounded-xl border border-[var(--aq-border-strong)] bg-[#080b14] text-left shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-white/[0.03] px-3 py-2">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400">
          {label.toUpperCase()}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {onRun && (
            <button
              type="button"
              onClick={() => onRun(code)}
              className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/15 px-2 py-1 text-[11px] font-semibold text-blue-300 transition hover:bg-blue-500/25"
              title="Run this code in sandbox"
            >
              <Play className="h-3 w-3" />
              <span>Run</span>
            </button>
          )}
          {onDebug && (
            <button
              type="button"
              onClick={() => onDebug(code)}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-blue-400/40 hover:text-white"
              title="Open step-by-step virtual trace"
            >
              <Bug className="h-3 w-3" />
              <span>Trace</span>
            </button>
          )}
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(code)}
              className="inline-flex items-center gap-1 rounded-md border border-violet-500/35 bg-violet-500/15 px-2 py-1 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-500/25"
              title="Apply this code to the active editor file"
            >
              <Replace className="h-3 w-3" />
              <span>Apply</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => downloadPythonFile(code, filename)}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:text-white"
            title={`Download as ${filename}`}
          >
            <Download className="h-3 w-3" />
            {!compact && <span>.py</span>}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
              copied
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
            }`}
            title="Copy code"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto py-2.5 font-mono text-[12.5px] leading-[1.6]">
        {lines.map((line, idx) => {
          const tokens = tokenizePythonLine(line);
          return (
            <div
              key={idx}
              className="flex min-w-max px-3 hover:bg-white/[0.03]"
            >
              <span className="mr-4 w-7 shrink-0 select-none text-right text-[11px] text-slate-600">
                {idx + 1}
              </span>
              <span className="whitespace-pre">
                {tokens.length === 0 ? ' ' : tokens.map((tok, tIdx) => (
                  <span key={tIdx} className={`py-tok-${tok.type}`}>
                    {tok.value}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
