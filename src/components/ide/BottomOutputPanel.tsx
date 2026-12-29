import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  FlaskConical,
  Loader2,
  Play,
  Sparkles,
  Terminal,
  Trash2
} from 'lucide-react';
import {
  BottomPanelTab,
  ExecutionLogEntry,
  ExecutionRunEntry,
  PythonLintWarning,
  TerminalTheme,
  TestSuiteResult
} from '../../types/ide';
import { downloadPythonFile, downloadTextFile } from '../../utils/fileActions';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { PythonCodeBlock } from '../common/PythonCodeBlock';

interface BottomOutputPanelProps {
  activeTab: BottomPanelTab;
  onChangeTab: (tab: BottomPanelTab) => void;
  runs: ExecutionRunEntry[];
  logs: ExecutionLogEntry[];
  lintWarnings: PythonLintWarning[];
  latestTestSuite: TestSuiteResult | null;
  terminalTheme: TerminalTheme;
  onTerminalThemeChange: (theme: TerminalTheme) => void;
  onRunTerminalPrompt: (command: string) => void;
  onApplyCode: (code: string) => void;
  onDebugCode: (code: string) => void;
  onRunCode: (code: string) => void;
  onFixErrorWithAi: (errorText: string) => void;
  onGenerateTests: () => void;
  onRunTestsInSandbox: () => void;
  onClearOutputs: () => void;
  onClearLogs: () => void;
  onCollapse?: () => void;
  onNotify: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export const BottomOutputPanel: React.FC<BottomOutputPanelProps> = ({
  activeTab,
  onChangeTab,
  runs,
  logs,
  lintWarnings,
  latestTestSuite,
  terminalTheme,
  onTerminalThemeChange,
  onRunTerminalPrompt,
  onApplyCode,
  onDebugCode,
  onRunCode,
  onFixErrorWithAi,
  onGenerateTests,
  onRunTestsInSandbox,
  onClearOutputs,
  onClearLogs,
  onCollapse,
  onNotify
}) => {
  const [terminalCmd, setTerminalCmd] = useState('');

  const errorRuns = runs.filter(
    (r) =>
      r.status === 'error' ||
      (r.executionOutcome && r.executionOutcome !== 'OUTCOME_OK')
  );
  const errorCount = errorRuns.length + lintWarnings.length;

  const tabs: {
    id: BottomPanelTab;
    label: string;
    count?: number;
  }[] = [
    { id: 'terminal', label: 'Terminal' },
    { id: 'output', label: 'Output', count: runs.length },
    { id: 'errors', label: 'Errors', count: errorCount },
    { id: 'tests', label: 'Test Results' },
    { id: 'logs', label: 'Execution Logs', count: logs.length }
  ];

  const handleDownloadConsoleLog = (content: string) => {
    const now = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadTextFile(content, `aqenix-console-log-${now}.txt`);
    onNotify('Console log downloaded!', 'success');
  };

  const handleDownloadAllOutputs = () => {
    const outputs = runs
      .filter((r) => r.executionOutput || r.rawMarkdown || r.errorMessage)
      .map(
        (r, i) =>
          `=== ENTRY #${runs.length - i} (${r.timestamp}) ===\n${
            r.executionOutput || r.errorMessage || r.rawMarkdown || ''
          }`
      );
    if (outputs.length === 0) {
      onNotify('No console logs available to download.', 'warning');
      return;
    }
    const now = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadTextFile(outputs.join('\n\n'), `aqenix-console-logs-${now}.txt`);
    onNotify('All console logs exported!', 'success');
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = terminalCmd.trim();
    if (!cmd) return;
    setTerminalCmd('');
    onRunTerminalPrompt(cmd);
  };

  return (
    <section
      aria-label="Bottom Execution and Output Panel"
      className="flex h-full min-h-0 flex-col overflow-hidden border-t border-[var(--aq-border)] bg-[var(--aq-bg-elevated)]"
    >
      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 py-1.5">
        <div
          role="tablist"
          aria-label="Output Panel Tabs"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-blue-500/15 text-blue-300'
                    : 'text-[var(--aq-text-muted)] hover:bg-white/[0.04] hover:text-[var(--aq-text)]'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      tab.id === 'errors'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-white/10 text-[var(--aq-text-secondary)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Terminal Color Theme"
            value={terminalTheme}
            onChange={(e) =>
              onTerminalThemeChange(e.target.value as TerminalTheme)
            }
            className="h-7 rounded-md border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2 text-[11px] font-medium text-[var(--aq-text-secondary)]"
          >
            <option value="default">Default Dark</option>
            <option value="monokai">Monokai</option>
            <option value="dracula">Dracula</option>
            <option value="solarized">Solarized Dark</option>
            <option value="nord">Nord</option>
            <option value="github-light">GitHub Light</option>
          </select>

          <button
            type="button"
            onClick={handleDownloadAllOutputs}
            title="Download console logs"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--aq-border)] bg-white/[0.03] px-2 text-[11px] font-medium text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]"
          >
            <Download className="h-3 w-3" />
            <span className="hidden sm:inline">Logs</span>
          </button>

          <button
            type="button"
            onClick={activeTab === 'logs' ? onClearLogs : onClearOutputs}
            title="Clear current panel"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--aq-border)] bg-white/[0.03] px-2 text-[11px] font-medium text-[var(--aq-text-secondary)] hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Minimize bottom panel"
              aria-label="Minimize bottom panel"
              className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--aq-text-muted)] hover:bg-white/10 hover:text-[var(--aq-text)] lg:inline-flex"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tab Body */}
      <div
        className={`terminal-theme-${terminalTheme} flex-1 overflow-y-auto p-3 sm:p-4`}
        style={{
          backgroundColor:
            activeTab === 'terminal' ? 'var(--term-bg)' : undefined,
          color: activeTab === 'terminal' ? 'var(--term-fg)' : undefined
        }}
      >
        {/* 1. TERMINAL TAB */}
        {activeTab === 'terminal' && (
          <div className="flex h-full flex-col justify-between gap-3 font-mono text-xs">
            <div className="space-y-3">
              <div
                className="flex items-center gap-2 border-b pb-2 text-[11px]"
                style={{
                  borderColor: 'var(--term-border)',
                  color: 'var(--term-muted)'
                }}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>
                  AQENIX Interactive Python 3.11 Sandbox • Type Python or a prompt
                  below and press Enter
                </span>
              </div>

              {runs.length === 0 ? (
                <div style={{ color: 'var(--term-muted)' }}>
                  Ready. Click <strong>Run</strong> in the editor toolbar or enter a
                  Python statement below (e.g.{' '}
                  <code>print(sum(range(1, 101)))</code>).
                </div>
              ) : (
                <div className="space-y-3">
                  {runs.slice(0, 6).map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border p-2.5"
                      style={{ borderColor: 'var(--term-border)' }}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <span style={{ color: 'var(--term-accent)' }}>
                          $ {entry.queryPreview}
                        </span>
                        <span style={{ color: 'var(--term-muted)' }}>
                          {entry.timestamp}
                          {entry.latencyMs ? ` (${entry.latencyMs}ms)` : ''}
                        </span>
                      </div>

                      {entry.status === 'loading' ? (
                        <div className="flex items-center gap-2 py-1 text-blue-300">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Running in Gemini Python sandbox...</span>
                        </div>
                      ) : entry.errorMessage ? (
                        <pre
                          className="whitespace-pre-wrap"
                          style={{ color: 'var(--term-err)' }}
                        >
                          {entry.errorMessage}
                        </pre>
                      ) : (
                        <pre
                          className="whitespace-pre-wrap"
                          style={{ color: 'var(--term-fg)' }}
                        >
                          {entry.executionOutput ||
                            entry.rawMarkdown ||
                            'Executed with no stdout.'}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleTerminalSubmit}
              className="mt-2 flex items-center gap-2 rounded-lg border px-3 py-2"
              style={{
                borderColor: 'var(--term-border)',
                backgroundColor: 'rgba(0,0,0,0.2)'
              }}
            >
              <span
                className="shrink-0 font-semibold"
                style={{ color: 'var(--term-ok)' }}
              >
                aqenix@py3.11:~$
              </span>
              <input
                type="text"
                value={terminalCmd}
                onChange={(e) => setTerminalCmd(e.target.value)}
                placeholder="print(2 ** 10) or ask Gemini to run Python..."
                aria-label="Terminal prompt input"
                className="min-w-0 flex-1 bg-transparent font-mono text-xs focus:outline-none"
                style={{ color: 'var(--term-fg)' }}
              />
              <button
                type="submit"
                className="inline-flex h-7 items-center gap-1 rounded-md bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500"
              >
                <Play className="h-3 w-3" />
                <span>Exec</span>
              </button>
            </form>
          </div>
        )}

        {/* 2. OUTPUT TAB */}
        {activeTab === 'output' && (
          <div className="space-y-4">
            {runs.length === 0 ? (
              <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--aq-border)] p-6 text-center">
                <Terminal className="mb-2 h-6 w-6 text-[var(--aq-text-muted)]" />
                <p className="text-sm font-medium text-[var(--aq-text-secondary)]">
                  No executions yet
                </p>
                <p className="mt-1 text-xs text-[var(--aq-text-muted)]">
                  Enter Python code or a prompt in the editor and click{' '}
                  <strong>Run</strong> (Ctrl+Enter).
                </p>
              </div>
            ) : (
              runs.map((run) => (
                <div
                  key={run.id}
                  className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3.5"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-blue-400/30 bg-blue-500/15 px-2 py-0.5 text-[11px] font-bold text-blue-300">
                        {run.title}
                      </span>
                      <span className="truncate font-mono text-xs text-[var(--aq-text-secondary)]">
                        {run.queryPreview}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--aq-text-muted)]">
                      {run.latencyMs && <span>{run.latencyMs} ms</span>}
                      <span>{run.timestamp}</span>
                    </div>
                  </div>

                  {run.status === 'loading' ? (
                    <div className="flex items-center gap-2 py-3 text-xs text-blue-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing with Gemini 3.6 sandbox...</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {run.rawMarkdown && (
                        <MarkdownRenderer
                          rawMarkdown={run.rawMarkdown}
                          fallbackHtml={run.markdownHtml}
                          onApplyCode={onApplyCode}
                          onDebugCode={onDebugCode}
                          onRunCode={onRunCode}
                        />
                      )}

                      {run.codeArtifacts?.map((art, i) => (
                        <PythonCodeBlock
                          key={i}
                          code={art.code}
                          label={`${art.language} code`}
                          filename={run.filename || 'script.py'}
                          onApply={onApplyCode}
                          onDebug={onDebugCode}
                          onRun={onRunCode}
                        />
                      ))}

                      {run.executionOutput && (
                        <div
                          className="overflow-hidden rounded-xl border p-3"
                          style={{
                            backgroundColor: 'var(--term-bg)',
                            borderColor: 'var(--term-border)'
                          }}
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span
                              className="inline-flex items-center gap-1.5 font-mono text-xs font-bold"
                              style={{
                                color:
                                  run.executionOutcome === 'OUTCOME_OK'
                                    ? 'var(--term-ok)'
                                    : 'var(--term-err)'
                              }}
                            >
                              {run.executionOutcome === 'OUTCOME_OK' ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" />
                              )}
                              {run.executionOutcome === 'OUTCOME_OK'
                                ? 'Code Executed Successfully'
                                : run.executionOutcome || 'Execution Result'}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleDownloadConsoleLog(run.executionOutput || '')
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
                            >
                              <Download className="h-3 w-3" />
                              <span>Console Log</span>
                            </button>
                          </div>
                          <pre
                            className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed"
                            style={{ color: 'var(--term-fg)' }}
                          >
                            {run.executionOutput}
                          </pre>
                        </div>
                      )}

                      {run.errorMessage && (
                        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-bold text-rose-300">
                              Execution Error
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onFixErrorWithAi(run.errorMessage || '')
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-100 hover:bg-rose-500/30"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>Fix with AI</span>
                            </button>
                          </div>
                          <pre className="whitespace-pre-wrap font-mono">
                            {run.errorMessage}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* 3. ERRORS TAB */}
        {activeTab === 'errors' && (
          <div className="space-y-3">
            {errorCount === 0 ? (
              <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--aq-border)] p-6 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-400" />
                <p className="text-sm font-medium text-[var(--aq-text)]">
                  No runtime errors or lint warnings
                </p>
                <p className="mt-1 text-xs text-[var(--aq-text-muted)]">
                  Static PEP 8 diagnostics and runtime exceptions appear here.
                </p>
              </div>
            ) : (
              <>
                {errorRuns.map((errRun) => {
                  const errText =
                    errRun.errorMessage ||
                    errRun.executionOutput ||
                    'Execution failed';
                  return (
                    <div
                      key={errRun.id}
                      className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300">
                          <AlertCircle className="h-4 w-4" />
                          Runtime / API Error • {errRun.timestamp}
                        </span>
                        <button
                          type="button"
                          onClick={() => onFixErrorWithAi(errText)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1 text-xs font-semibold text-white hover:bg-violet-500"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Fix with AI</span>
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-xs text-rose-200">
                        {errText}
                      </pre>
                    </div>
                  );
                })}

                {lintWarnings.map((warn, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 text-amber-200">
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] font-bold">
                        Line {warn.line}
                      </span>
                      <span>{warn.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onFixErrorWithAi(warn.message)}
                      className="shrink-0 text-[11px] font-semibold text-amber-300 hover:underline"
                    >
                      Ask AI
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* 4. TEST RESULTS TAB */}
        {activeTab === 'tests' && (
          <div className="space-y-3">
            {!latestTestSuite ? (
              <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--aq-border)] p-6 text-center">
                <FlaskConical className="mb-2 h-6 w-6 text-violet-400" />
                <p className="text-sm font-medium text-[var(--aq-text)]">
                  No unit test suite generated yet
                </p>
                <p className="mt-1 max-w-md text-xs text-[var(--aq-text-muted)]">
                  Generate a Python <code>unittest</code> suite for your active file
                  and run it directly inside the Gemini sandbox.
                </p>
                <button
                  type="button"
                  onClick={onGenerateTests}
                  className="aq-primary-btn mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Generate Unit Tests</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[var(--aq-text)]">
                      <span>Unit Test Suite ({latestTestSuite.filename})</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          latestTestSuite.executionStatus === 'passed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : latestTestSuite.executionStatus === 'failed'
                              ? 'bg-rose-500/20 text-rose-300'
                              : latestTestSuite.executionStatus === 'running'
                                ? 'bg-blue-500/20 text-blue-300'
                                : 'bg-violet-500/20 text-violet-300'
                        }`}
                      >
                        {latestTestSuite.executionStatus}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--aq-text-muted)]">
                      Generated at {latestTestSuite.timestamp}
                      {latestTestSuite.latencyMs
                        ? ` • ${latestTestSuite.latencyMs}ms`
                        : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadPythonFile(
                          latestTestSuite.testCode,
                          'test_suite.py'
                        )
                      }
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--aq-border)] px-2.5 text-xs font-semibold text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>test_suite.py</span>
                    </button>
                    <button
                      type="button"
                      onClick={onRunTestsInSandbox}
                      disabled={latestTestSuite.executionStatus === 'running'}
                      className="aq-primary-btn inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold disabled:opacity-60"
                    >
                      {latestTestSuite.executionStatus === 'running' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      )}
                      <span>Run Tests in Sandbox</span>
                    </button>
                  </div>
                </div>

                {latestTestSuite.executionOutput && (
                  <div className="rounded-xl border border-white/10 bg-[#080b14] p-3 font-mono text-xs text-slate-200">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sandbox Test Runner Output
                    </div>
                    <pre className="whitespace-pre-wrap">
                      {latestTestSuite.executionOutput}
                    </pre>
                  </div>
                )}

                {latestTestSuite.testCode && (
                  <PythonCodeBlock
                    code={latestTestSuite.testCode}
                    label="unittest suite"
                    filename="test_suite.py"
                    onApply={onApplyCode}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. EXECUTION LOGS TAB */}
        {activeTab === 'logs' && (
          <div className="space-y-2">
            {logs.length === 0 ? (
              <div className="flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--aq-border)] p-6 text-center">
                <FileText className="mb-2 h-6 w-6 text-[var(--aq-text-muted)]" />
                <p className="text-sm font-medium text-[var(--aq-text-secondary)]">
                  Execution log stream is empty
                </p>
                <p className="mt-1 text-xs text-[var(--aq-text-muted)]">
                  Runs, formatting, traces, test generation, and AI audits are
                  logged here with timings.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[var(--aq-border)]">
                {logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 py-2 font-mono text-[11.5px] last:border-b-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          entry.status === 'success'
                            ? 'bg-emerald-400'
                            : entry.status === 'error'
                              ? 'bg-rose-400'
                              : 'bg-blue-400'
                        }`}
                      />
                      <span className="shrink-0 text-[var(--aq-text-muted)]">
                        [{entry.timestamp}]
                      </span>
                      <span className="shrink-0 font-bold text-[var(--aq-text)]">
                        {entry.action}
                      </span>
                      <span className="truncate text-[var(--aq-text-secondary)]">
                        ({entry.filename}) — {entry.detail}
                      </span>
                    </div>
                    {entry.latencyMs !== undefined && (
                      <span className="shrink-0 text-[11px] text-blue-300">
                        {entry.latencyMs} ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
