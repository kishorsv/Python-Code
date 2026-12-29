import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  Check,
  Copy,
  Download,
  FileCode2,
  FlaskConical,
  Gauge,
  GitCompare,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Wand2
} from 'lucide-react';
import { QUICK_PRESETS } from '../../data/presets';
import { CodeMetrics, IdeSettings, WorkspaceFile } from '../../types/ide';
import { copyTextToClipboard, downloadPythonFile } from '../../utils/fileActions';
import { tokenizePythonLine } from '../../utils/pythonAnalysis';

interface CodeEditorPanelProps {
  files: WorkspaceFile[];
  activeFile: WorkspaceFile;
  settings: IdeSettings;
  metrics: CodeMetrics;
  autoSaveState: 'saved' | 'typing';
  isRunning: boolean;
  isFormatting: boolean;
  isProfiling: boolean;
  isSuggesting: boolean;
  isGeneratingTests: boolean;
  onSelectFile: (id: string) => void;
  onCreateFilePrompt: () => void;
  onCodeChange: (nextCode: string) => void;
  onRun: () => void;
  onFormat: () => void;
  onDebug: () => void;
  onClear: () => void;
  onSuggest: () => void;
  onProfile: () => void;
  onGenerateTests: () => void;
  onOpenDiff: () => void;
  onNotify: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  files,
  activeFile,
  settings,
  metrics,
  autoSaveState,
  isRunning,
  isFormatting,
  isProfiling,
  isSuggesting,
  isGeneratingTests,
  onSelectFile,
  onCreateFilePrompt,
  onCodeChange,
  onRun,
  onFormat,
  onDebug,
  onClear,
  onSuggest,
  onProfile,
  onGenerateTests,
  onOpenDiff,
  onNotify
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const highlightRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [activeLine, setActiveLine] = useState(1);
  const [copiedCode, setCopiedCode] = useState(false);

  const code = activeFile.content;
  const lines = useMemo(() => code.split('\n'), [code]);

  const tokenizedLines = useMemo(
    () => lines.map((line) => tokenizePythonLine(line)),
    [lines]
  );

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const updateCursorLine = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart || 0;
    const lineNum = ta.value.slice(0, pos).split('\n').length;
    setActiveLine(lineNum);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const indentUnit = ' '.repeat(settings.tabSize);

    // Tab / Shift+Tab indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = code.slice(lineStart, start);
        const removeMatch = linePrefix.match(new RegExp(`^ {1,${settings.tabSize}}`));
        if (removeMatch) {
          const rmLen = removeMatch[0].length;
          const next = code.slice(0, lineStart) + code.slice(lineStart + rmLen);
          onCodeChange(next);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = Math.max(lineStart, start - rmLen);
          });
        }
      } else {
        const next = code.slice(0, start) + indentUnit + code.slice(end);
        onCodeChange(next);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + indentUnit.length;
        });
      }
      return;
    }

    // Enter auto-indent (preserve current indent + extra indent after ':')
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLine = code.slice(lineStart, start);
      const leadingMatch = currentLine.match(/^\s*/);
      const baseIndent = leadingMatch ? leadingMatch[0] : '';
      const trimmedRight = currentLine.trimEnd();
      const extraIndent = trimmedRight.endsWith(':') ? indentUnit : '';
      const insertText = `\n${baseIndent}${extraIndent}`;

      const next = code.slice(0, start) + insertText + code.slice(end);
      onCodeChange(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + insertText.length;
        updateCursorLine();
      });
    }
  };

  const handleCopyCode = async () => {
    if (!code.trim()) {
      onNotify('Editor is empty. Nothing to copy.', 'warning');
      return;
    }
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopiedCode(true);
      onNotify('Python code copied to clipboard!', 'success');
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownloadPy = () => {
    if (!code.trim()) {
      onNotify('Editor is empty. Enter Python code before exporting.', 'warning');
      return;
    }
    downloadPythonFile(code, activeFile.name || 'script.py');
    onNotify(`Exported ${activeFile.name}`, 'success');
  };

  const lineHeightPx = Math.round(settings.fontSize * 1.65);

  const complexityColors = {
    low: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    moderate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    high: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  };

  return (
    <section
      aria-label="Python Code Editor"
      className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--aq-bg)]"
    >
      {/* File Tabs Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[var(--aq-border)] bg-[var(--aq-surface)] px-2">
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {files.map((f) => {
            const active = f.id === activeFile.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFile(f.id)}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs transition ${
                  active
                    ? 'border-blue-500/35 bg-[var(--aq-bg)] font-semibold text-[var(--aq-text)] shadow-sm'
                    : 'border-transparent text-[var(--aq-text-muted)] hover:bg-white/[0.04] hover:text-[var(--aq-text)]'
                }`}
              >
                <FileCode2
                  className={`h-3.5 w-3.5 ${
                    active ? 'text-blue-400' : 'text-[var(--aq-text-muted)]'
                  }`}
                />
                <span>{f.name}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onCreateFilePrompt}
            title="Create new Python file"
            aria-label="Create new Python file"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--aq-text-muted)] transition hover:bg-white/[0.06] hover:text-[var(--aq-text)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="hidden items-center gap-2 pr-1 text-[11px] sm:flex">
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium ${
              autoSaveState === 'typing'
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-emerald-500/15 text-emerald-400'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                autoSaveState === 'typing' ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
            {autoSaveState === 'typing' ? 'Saving...' : 'Auto-saved'}
          </span>
        </div>
      </div>

      {/* Professional Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--aq-border)] bg-[var(--aq-bg-elevated)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Primary Run Button */}
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            title="Run Python code or prompt (Ctrl+Enter)"
            className="aq-primary-btn inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>{isRunning ? 'Running...' : 'Run'}</span>
            <kbd className="hidden rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
              Ctrl+↵
            </kbd>
          </button>

          {/* Format Button */}
          <button
            type="button"
            onClick={onFormat}
            disabled={isFormatting}
            title="Format Python code to PEP 8 with Gemini (Ctrl+S)"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 text-xs font-semibold text-[var(--aq-text)] transition hover:border-blue-400/50 disabled:opacity-50"
          >
            {isFormatting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
            ) : (
              <Wand2 className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span>{isFormatting ? 'Formatting...' : 'Format'}</span>
          </button>

          {/* Debug Button */}
          <button
            type="button"
            onClick={onDebug}
            title="Step-by-step virtual trace & variable inspector (Ctrl+D)"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 text-xs font-semibold text-[var(--aq-text)] transition hover:border-violet-400/50"
          >
            <Bug className="h-3.5 w-3.5 text-violet-400" />
            <span>Debug</span>
          </button>

          {/* Clear Button */}
          <button
            type="button"
            onClick={onClear}
            title="Clear current editor buffer"
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>

        {/* Secondary Developer Tools */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onSuggest}
            disabled={isSuggesting}
            title="Suggest AI improvements (Ctrl+I)"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--aq-text)] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">Improve</span>
          </button>

          <button
            type="button"
            onClick={onProfile}
            disabled={isProfiling}
            title="Analyze Big-O complexity & performance bottlenecks (Ctrl+Shift+P)"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:border-amber-400/40 hover:text-[var(--aq-text)] disabled:opacity-50"
          >
            <Gauge className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Profile</span>
          </button>

          <button
            type="button"
            onClick={onGenerateTests}
            disabled={isGeneratingTests}
            title="Generate Python unit tests"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:border-violet-400/40 hover:text-[var(--aq-text)] disabled:opacity-50"
          >
            <FlaskConical className="h-3.5 w-3.5 text-violet-400" />
            <span className="hidden sm:inline">Tests</span>
          </button>

          <button
            type="button"
            onClick={onOpenDiff}
            title="Compare diff against last executed snippet"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)] sm:hidden"
          >
            <GitCompare className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy raw Python code"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)]"
          >
            {copiedCode ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">
              {copiedCode ? 'Copied' : 'Copy'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPy}
            title="Export as .py file"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-[11.5px] font-semibold text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">.py</span>
          </button>
        </div>
      </div>

      {/* Main Syntax-Highlighted Editor Canvas */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[var(--aq-bg)]">
        {/* Line Numbers Gutter */}
        {settings.showLineNumbers && (
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-12 shrink-0 select-none overflow-hidden border-r border-[var(--aq-border)] bg-[var(--aq-surface)]/45 py-4 pr-2.5 text-right font-mono text-[var(--aq-text-muted)]"
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: `${lineHeightPx}px`
            }}
          >
            {lines.map((_, idx) => {
              const ln = idx + 1;
              const isCurrent = ln === activeLine;
              return (
                <div
                  key={ln}
                  className={
                    isCurrent
                      ? 'font-semibold text-blue-400'
                      : 'text-[var(--aq-text-muted)] opacity-70'
                  }
                >
                  {ln}
                </div>
              );
            })}
          </div>
        )}

        {/* Overlay Highlighted Code + Transparent Textarea */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          {/* Syntax Highlighted Backdrop */}
          <pre
            ref={highlightRef}
            aria-hidden="true"
            className={`aq-code-layer pointer-events-none absolute inset-0 m-0 overflow-hidden p-4 ${
              settings.wordWrap ? 'wrap-enabled' : ''
            }`}
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: `${lineHeightPx}px`
            }}
          >
            {tokenizedLines.map((lineTokens, lineIdx) => (
              <div
                key={lineIdx}
                className={
                  lineIdx + 1 === activeLine
                    ? 'rounded bg-blue-500/[0.045]'
                    : undefined
                }
              >
                {lineTokens.length === 0
                  ? ' '
                  : lineTokens.map((tok, tokIdx) => (
                      <span key={tokIdx} className={`py-tok-${tok.type}`}>
                        {tok.value}
                      </span>
                    ))}
              </div>
            ))}
          </pre>

          {/* Editable Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {
              onCodeChange(e.target.value);
              updateCursorLine();
            }}
            onScroll={syncScroll}
            onClick={updateCursorLine}
            onKeyUp={updateCursorLine}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={`Python code editor for ${activeFile.name}`}
            placeholder="Write Python 3.11 code here or enter a natural-language prompt (e.g., 'Calculate the sum of the first 50 primes')..."
            className={`aq-code-layer relative z-10 h-full w-full resize-none border-0 bg-transparent p-4 text-transparent caret-[var(--aq-blue-bright)] selection:bg-blue-500/30 placeholder:text-[var(--aq-text-muted)] focus:outline-none ${
              settings.wordWrap
                ? 'wrap-enabled overflow-y-auto overflow-x-hidden'
                : 'overflow-auto'
            }`}
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: `${lineHeightPx}px`
            }}
          />

          {/* Helpful Empty-State Quick Launch Chips */}
          {!code.trim() && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-bg-elevated)]/90 p-3 backdrop-blur-md">
              <span className="text-xs font-medium text-[var(--aq-text-muted)]">
                Quick examples:
              </span>
              {QUICK_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onCodeChange(preset.code)}
                  className="pointer-events-auto cursor-pointer rounded-lg border border-[var(--aq-border)] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[var(--aq-text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--aq-text)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Code Metrics Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 py-1.5 text-[11px] text-[var(--aq-text-muted)]">
        <div className="flex flex-wrap items-center gap-3 font-mono">
          <span>
            Ln <strong className="text-[var(--aq-text)]">{activeLine}</strong>
          </span>
          <span>
            LOC <strong className="text-[var(--aq-text)]">{metrics.loc}</strong>
          </span>
          <span>
            SLOC <strong className="text-[var(--aq-text)]">{metrics.sloc}</strong>
          </span>
          <span className="hidden sm:inline">
            Funcs <strong className="text-[var(--aq-text)]">{metrics.funcs}</strong>
          </span>
          <span className="hidden sm:inline">
            Classes{' '}
            <strong className="text-[var(--aq-text)]">{metrics.classes}</strong>
          </span>
          <span className="hidden md:inline">
            Chars <strong className="text-[var(--aq-text)]">{metrics.chars}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {metrics.lintWarnings.length > 0 && (
            <span
              title={metrics.lintWarnings[0].message}
              className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-amber-300"
            >
              <AlertTriangle className="h-3 w-3" />
              {metrics.lintWarnings.length} PEP 8 note(s)
            </span>
          )}
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-semibold ${complexityColors[metrics.complexityLevel]}`}
          >
            Complexity: {metrics.complexityLabel}
          </span>
          <span className="hidden rounded-md bg-blue-500/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-blue-300 sm:inline">
            PEP 8 {metrics.pep8Score}%
          </span>
        </div>
      </div>
    </section>
  );
};
