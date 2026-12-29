import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FileCode2, FolderOpen, Sparkles, Terminal } from 'lucide-react';
import { ToastStack } from '../components/common/ToastStack';
import { AiAssistantPanel } from '../components/ide/AiAssistantPanel';
import { BottomOutputPanel } from '../components/ide/BottomOutputPanel';
import { CodeEditorPanel } from '../components/ide/CodeEditorPanel';
import { DebugTraceModal } from '../components/ide/DebugTraceModal';
import { DiffModal } from '../components/ide/DiffModal';
import { IdeSidebar } from '../components/ide/IdeSidebar';
import { IdeTopBar } from '../components/ide/IdeTopBar';
import { ShortcutsModal } from '../components/ide/ShortcutsModal';
import { DEFAULT_WORKSPACE_FILES, QUICK_PRESETS } from '../data/presets';
import {
  askGeminiAssistant,
  executeUnitTestsInSandbox,
  formatPythonCodeWithAi,
  generateUnitTestSuite,
  generateVirtualDebugTrace,
  hasConfiguredApiKey,
  hasEnvApiKey,
  profileScriptPerformance,
  runPythonOrPrompt,
  suggestCodeImprovements
} from '../services/gemini';
import {
  loadActiveFileId,
  loadCustomApiKey,
  loadCustomSnippets,
  loadHistory,
  loadIdeSettings,
  loadSavedProjects,
  loadSharedLinks,
  loadTheme,
  loadWorkspaceFiles,
  saveActiveFileId,
  saveCustomApiKey,
  saveCustomSnippets,
  saveHistory,
  saveIdeSettings,
  saveLegacyDraft,
  saveSavedProjects,
  saveSharedLinks,
  saveTheme,
  saveWorkspaceFiles
} from '../services/storage';
import {
  AiChatMessage,
  AppTheme,
  BottomPanelTab,
  DebugStep,
  ExecutionLogEntry,
  ExecutionRunEntry,
  HistoryItem,
  IdeSettings,
  SavedProject,
  SavedSnippet,
  ShareExpirationOption,
  SharedLinkItem,
  SidebarSection,
  TerminalTheme,
  TestSuiteResult,
  ToastItem,
  WorkspaceFile
} from '../types/ide';
import { copyTextToClipboard } from '../utils/fileActions';
import { calculateCodeMetrics } from '../utils/pythonAnalysis';
import {
  computeExpirationTimestamp,
  encodeBase64Url,
  extractCurrentUrlSnippet,
  inferExpirationOption,
  parseSharePayload
} from '../utils/share';

interface IdePageProps {
  onNavigateHome: () => void;
}

function nowTimeStr(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function shortTimeStr(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export const IdePage: React.FC<IdePageProps> = ({ onNavigateHome }) => {
  const [files, setFiles] = useState<WorkspaceFile[]>(() => loadWorkspaceFiles());
  const [activeFileId, setActiveFileId] = useState<string>(() =>
    loadActiveFileId(files)
  );
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() =>
    loadHistory()
  );
  const [sharedLinks, setSharedLinks] = useState<SharedLinkItem[]>(() =>
    loadSharedLinks()
  );
  const [customSnippets, setCustomSnippets] = useState<SavedSnippet[]>(() =>
    loadCustomSnippets()
  );
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() =>
    loadSavedProjects()
  );
  const [settings, setSettings] = useState<IdeSettings>(() => loadIdeSettings());
  const [theme, setTheme] = useState<AppTheme>(() => loadTheme());
  const [customKeySet, setCustomKeySet] = useState<boolean>(() =>
    Boolean(loadCustomApiKey())
  );

  // Layout states
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [sidebarSection, setSidebarSection] =
    useState<SidebarSection>('explorer');
  const [bottomPanelOpen, setBottomPanelOpen] = useState<boolean>(true);
  const [bottomTab, setBottomTab] = useState<BottomPanelTab>('output');
  const [aiPanelOpen, setAiPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );
  const [mobileView, setMobileView] = useState<'editor' | 'files' | 'ai'>('editor');

  // Resizable dimensions (desktop)
  const [sidebarWidth, setSidebarWidth] = useState(276);
  const [aiPanelWidth, setAiPanelWidth] = useState(344);
  const [bottomHeight, setBottomHeight] = useState(250);

  // Execution & Editor states
  const [autoSaveState, setAutoSaveState] = useState<'saved' | 'typing'>('saved');
  const [shareExpiration, setShareExpiration] =
    useState<ShareExpirationOption>('24h');
  const [runs, setRuns] = useState<ExecutionRunEntry[]>([]);
  const [logs, setLogs] = useState<ExecutionLogEntry[]>([]);
  const [latestTestSuite, setLatestTestSuite] =
    useState<TestSuiteResult | null>(null);
  const [lastExecutedSnippet, setLastExecutedSnippet] = useState<string | null>(
    () => (loadHistory()[0]?.text ?? null)
  );

  const [isRunning, setIsRunning] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [isProfiling, setIsProfiling] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isGeneratingTests, setIsGeneratingTests] = useState(false);

  // AI Chat state
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Modals & Toasts
  const [diffOpen, setDiffOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugLoading, setDebugLoading] = useState(false);
  const [debugSourceCode, setDebugSourceCode] = useState('');
  const [debugSteps, setDebugSteps] = useState<DebugStep[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const autoSaveTimerRef = useRef<number | undefined>(undefined);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) || files[0],
    [files, activeFileId]
  );

  const metrics = useMemo(
    () => calculateCodeMetrics(activeFile?.content || ''),
    [activeFile?.content]
  );

  const notify = useCallback(
    (
      message: string,
      type: 'success' | 'info' | 'warning' | 'error' = 'info'
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const appendLog = useCallback(
    (
      action: string,
      status: ExecutionLogEntry['status'],
      detail: string,
      latencyMs?: number,
      filename?: string
    ) => {
      setLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowTimeStr(),
          action,
          filename: filename || activeFile?.name || 'main.py',
          status,
          latencyMs,
          detail
        },
        ...prev
      ]);
    },
    [activeFile?.name]
  );

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    document.title = `AQENIX IDE — ${activeFile?.name || 'main.py'}`;
  }, [theme, activeFile?.name]);

  // Persist workspace files & active file ID
  useEffect(() => {
    saveWorkspaceFiles(files);
  }, [files]);

  useEffect(() => {
    saveActiveFileId(activeFileId);
  }, [activeFileId]);

  // Handle URL deep links & shared snippets on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const { code: sharedCode, isExpired } = extractCurrentUrlSnippet();

    if (isExpired) {
      notify('This shared snippet link has expired.', 'warning');
    } else if (sharedCode) {
      setFiles((prev) => {
        const next = [...prev];
        if (next[0]) {
          next[0] = {
            ...next[0],
            content: sharedCode,
            updatedAt: new Date().toISOString()
          };
        }
        return next;
      });
      saveLegacyDraft(sharedCode);
      notify('Loaded shared Python code snippet from link', 'success');
    }

    const presetId = params.get('preset');
    if (presetId) {
      const preset = QUICK_PRESETS.find((p) => p.id === presetId);
      if (preset) {
        setFiles((prev) =>
          prev.map((f, idx) =>
            idx === 0
              ? { ...f, content: preset.code, updatedAt: new Date().toISOString() }
              : f
          )
        );
        notify(`Loaded ${preset.label} preset`, 'info');
      }
    }

    const sidebarParam = params.get('sidebar') as SidebarSection | null;
    if (
      sidebarParam &&
      ['explorer', 'snippets', 'history', 'projects', 'settings'].includes(
        sidebarParam
      )
    ) {
      setSidebarSection(sidebarParam);
      setSidebarOpen(true);
    }

    const tabParam = params.get('tab') as BottomPanelTab | null;
    if (
      tabParam &&
      ['terminal', 'output', 'errors', 'tests', 'logs'].includes(tabParam)
    ) {
      setBottomTab(tabParam);
      setBottomPanelOpen(true);
    }

    if (params.get('panel') === 'ai') {
      setAiPanelOpen(true);
      setMobileView('ai');
      const modeParam = params.get('mode');
      if (modeParam === 'bugs') {
        notify('AI Assistant open — click "Find Bugs" or ask a question.', 'info');
      } else if (modeParam === 'improve') {
        notify('AI Assistant open — click "Suggest Improvements" to review code.', 'info');
      } else if (modeParam === 'profile') {
        notify('AI Assistant open — click "Optimize" for Big-O profiling.', 'info');
      }
    }

    if (params.get('modal') === 'shortcuts') {
      setShortcutsOpen(true);
    }

    if (params.get('action') === 'debug') {
      setBottomPanelOpen(true);
      notify('Virtual Trace ready — click Debug (Ctrl+D) in the toolbar to step through code.', 'info');
    }
  }, [notify]);

  const updateActiveCode = useCallback(
    (nextCode: string, immediate = false) => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === activeFileId
            ? { ...f, content: nextCode, updatedAt: new Date().toISOString() }
            : f
        )
      );

      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }

      if (!settings.autoSave && !immediate) return;

      if (immediate) {
        saveLegacyDraft(nextCode);
        setAutoSaveState('saved');
      } else {
        setAutoSaveState('typing');
        autoSaveTimerRef.current = window.setTimeout(() => {
          saveLegacyDraft(nextCode);
          setAutoSaveState('saved');
        }, 2000);
      }
    },
    [activeFileId, settings.autoSave]
  );

  const recordExecutionHistory = useCallback(
    (text: string, latencyMs?: number, status: 'ok' | 'error' = 'ok') => {
      const nextItem: HistoryItem = {
        id: String(Date.now()),
        text,
        timestamp: shortTimeStr(),
        latencyMs,
        status,
        filename: activeFile?.name
      };
      setHistoryItems((prev) => {
        const filtered = prev.filter((h) => h.text !== text);
        const updated = [nextItem, ...filtered].slice(0, 10);
        saveHistory(updated);
        return updated;
      });
    },
    [activeFile?.name]
  );

  // CORE ACTION: Run Python / Prompt
  const handleRun = useCallback(
    async (overrideCode?: string, targetTab: BottomPanelTab = 'output') => {
      const text = (overrideCode ?? activeFile?.content ?? '').trim();
      if (!text) {
        notify('Enter Python code or a prompt before running.', 'warning');
        return;
      }

      const runId = `run-${Date.now()}`;
      const queryPreview =
        text.split('\n')[0].slice(0, 72) + (text.length > 72 ? '...' : '');

      setBottomPanelOpen(true);
      setBottomTab(targetTab);
      setIsRunning(true);
      setLastExecutedSnippet(text);

      setRuns((prev) => [
        {
          id: runId,
          type: targetTab === 'terminal' ? 'terminal' : 'run',
          title: 'Python Sandbox',
          queryPreview,
          filename: activeFile?.name,
          timestamp: nowTimeStr(),
          status: 'loading',
          sourceCodeSnapshot: text
        },
        ...prev
      ]);

      try {
        const result = await runPythonOrPrompt(text, settings.model);
        const hasOutcomeError =
          result.executionOutcome && result.executionOutcome !== 'OUTCOME_OK';

        setRuns((prev) =>
          prev.map((r) =>
            r.id === runId
              ? {
                  ...r,
                  status: hasOutcomeError ? 'error' : 'ok',
                  latencyMs: result.latencyMs,
                  markdownHtml: result.markdownHtml,
                  rawMarkdown: result.rawMarkdown,
                  codeArtifacts: result.codeArtifacts,
                  executionOutcome: result.executionOutcome,
                  executionOutput: result.executionOutput
                }
              : r
          )
        );

        recordExecutionHistory(text, result.latencyMs, hasOutcomeError ? 'error' : 'ok');
        appendLog(
          'RUN',
          hasOutcomeError ? 'error' : 'success',
          result.executionOutcome || 'Executed response',
          result.latencyMs
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setRuns((prev) =>
          prev.map((r) =>
            r.id === runId
              ? { ...r, status: 'error', errorMessage: msg }
              : r
          )
        );
        recordExecutionHistory(text, undefined, 'error');
        appendLog('RUN', 'error', msg);
        notify('Execution encountered an error. Check Output / Errors.', 'error');
      } finally {
        setIsRunning(false);
      }
    },
    [activeFile, settings.model, notify, recordExecutionHistory, appendLog]
  );

  // Format Python (PEP 8)
  const handleFormat = useCallback(async () => {
    const code = activeFile?.content || '';
    if (!code.trim()) {
      notify('Enter Python code to format.', 'warning');
      return;
    }

    setIsFormatting(true);
    try {
      const { formattedCode, latencyMs } = await formatPythonCodeWithAi(
        code,
        settings.model
      );
      updateActiveCode(formattedCode, true);
      appendLog('FORMAT', 'success', 'Formatted to PEP 8', latencyMs);
      notify('Formatted Python code to PEP 8!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog('FORMAT', 'error', msg);
      notify(`Format failed: ${msg}`, 'error');
    } finally {
      setIsFormatting(false);
    }
  }, [activeFile?.content, settings.model, updateActiveCode, appendLog, notify]);

  // Step Debugger / Virtual Trace
  const handleDebug = useCallback(
    async (targetCode?: string) => {
      const codeToTrace = (targetCode ?? activeFile?.content ?? '').trim();
      if (!codeToTrace) {
        notify('Enter Python code to start the Step Debugger.', 'warning');
        return;
      }

      setDebugSourceCode(codeToTrace);
      setDebugSteps([]);
      setDebugLoading(true);
      setDebugOpen(true);

      try {
        const { steps, latencyMs } = await generateVirtualDebugTrace(
          codeToTrace,
          settings.model
        );
        setDebugSteps(steps);
        appendLog(
          'DEBUG TRACE',
          'success',
          `Generated ${steps.length} execution trace steps`,
          latencyMs
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setDebugOpen(false);
        appendLog('DEBUG TRACE', 'error', msg);
        notify(`Debug trace failed: ${msg}`, 'error');
      } finally {
        setDebugLoading(false);
      }
    },
    [activeFile?.content, settings.model, appendLog, notify]
  );

  // Suggest Improvements
  const handleSuggestImprovements = useCallback(async () => {
    const code = (activeFile?.content || '').trim();
    if (!code) {
      notify('Enter Python code before requesting improvements.', 'warning');
      return;
    }

    const runId = `suggest-${Date.now()}`;
    setIsSuggesting(true);
    setBottomPanelOpen(true);
    setBottomTab('output');

    setRuns((prev) => [
      {
        id: runId,
        type: 'suggest',
        title: 'AI Improvements',
        queryPreview: `Reviewing ${activeFile.name}`,
        filename: activeFile.name,
        timestamp: nowTimeStr(),
        status: 'loading'
      },
      ...prev
    ]);

    try {
      const res = await suggestCodeImprovements(code, settings.model);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                status: 'ok',
                latencyMs: res.latencyMs,
                markdownHtml: res.markdownHtml,
                rawMarkdown: res.rawMarkdown
              }
            : r
        )
      );
      appendLog('IMPROVE', 'success', 'Generated AI code review', res.latencyMs);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId ? { ...r, status: 'error', errorMessage: msg } : r
        )
      );
      appendLog('IMPROVE', 'error', msg);
    } finally {
      setIsSuggesting(false);
    }
  }, [activeFile, settings.model, notify, appendLog]);

  // Profile Performance
  const handleProfilePerformance = useCallback(async () => {
    const code = (activeFile?.content || '').trim();
    if (!code) {
      notify('Enter Python code before profiling performance.', 'warning');
      return;
    }

    const runId = `profile-${Date.now()}`;
    setIsProfiling(true);
    setBottomPanelOpen(true);
    setBottomTab('output');

    setRuns((prev) => [
      {
        id: runId,
        type: 'profile',
        title: 'Performance Profile',
        queryPreview: `Complexity & bottlenecks in ${activeFile.name}`,
        filename: activeFile.name,
        timestamp: nowTimeStr(),
        status: 'loading'
      },
      ...prev
    ]);

    try {
      const res = await profileScriptPerformance(code, settings.model);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                status: 'ok',
                latencyMs: res.latencyMs,
                markdownHtml: res.markdownHtml,
                rawMarkdown: res.rawMarkdown
              }
            : r
        )
      );
      appendLog('PROFILE', 'success', 'Big-O analysis complete', res.latencyMs);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId ? { ...r, status: 'error', errorMessage: msg } : r
        )
      );
      appendLog('PROFILE', 'error', msg);
    } finally {
      setIsProfiling(false);
    }
  }, [activeFile, settings.model, notify, appendLog]);

  // Generate Unit Tests
  const handleGenerateTests = useCallback(async () => {
    const code = (activeFile?.content || '').trim();
    if (!code) {
      notify('Enter Python code before generating unit tests.', 'warning');
      return;
    }

    const runId = `tests-${Date.now()}`;
    setIsGeneratingTests(true);
    setBottomPanelOpen(true);
    setBottomTab('tests');

    setRuns((prev) => [
      {
        id: runId,
        type: 'tests',
        title: 'Unit Tests',
        queryPreview: `Generating unittest suite for ${activeFile.name}`,
        filename: activeFile.name,
        timestamp: nowTimeStr(),
        status: 'loading'
      },
      ...prev
    ]);

    try {
      const res = await generateUnitTestSuite(code, settings.model);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId
            ? {
                ...r,
                status: 'ok',
                latencyMs: res.latencyMs,
                markdownHtml: res.markdownHtml,
                rawMarkdown: res.rawMarkdown
              }
            : r
        )
      );
      setLatestTestSuite({
        id: runId,
        timestamp: nowTimeStr(),
        filename: activeFile.name,
        testCode: res.extractedTestCode || code,
        explanationHtml: res.markdownHtml,
        executionStatus: 'generated',
        latencyMs: res.latencyMs
      });
      appendLog('UNIT TESTS', 'success', 'Generated unittest suite', res.latencyMs);
      notify('Unit test suite generated! Click "Run Tests in Sandbox" to verify.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setRuns((prev) =>
        prev.map((r) =>
          r.id === runId ? { ...r, status: 'error', errorMessage: msg } : r
        )
      );
      appendLog('UNIT TESTS', 'error', msg);
      notify(`Test generation failed: ${msg}`, 'error');
    } finally {
      setIsGeneratingTests(false);
    }
  }, [activeFile, settings.model, notify, appendLog]);

  // Run Generated Tests in Sandbox
  const handleRunTestsInSandbox = useCallback(async () => {
    if (!latestTestSuite?.testCode) return;

    setLatestTestSuite((prev) =>
      prev ? { ...prev, executionStatus: 'running' } : null
    );

    try {
      const result = await executeUnitTestsInSandbox(
        activeFile?.content || '',
        latestTestSuite.testCode,
        settings.model
      );
      const output = result.executionOutput || result.rawMarkdown || 'Completed.';
      const passed =
        result.executionOutcome === 'OUTCOME_OK' &&
        !/\bFAILED\b|\bTraceback\b/i.test(output);

      setLatestTestSuite((prev) =>
        prev
          ? {
              ...prev,
              executionStatus: passed ? 'passed' : 'failed',
              executionOutput: output,
              latencyMs: result.latencyMs
            }
          : null
      );
      appendLog(
        'TEST RUN',
        passed ? 'success' : 'error',
        passed ? 'Unit test suite passed' : 'Test assertions reported failures',
        result.latencyMs
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setLatestTestSuite((prev) =>
        prev
          ? {
              ...prev,
              executionStatus: 'failed',
              executionOutput: msg
            }
          : null
      );
      appendLog('TEST RUN', 'error', msg);
    }
  }, [latestTestSuite, activeFile?.content, settings.model, appendLog]);

  // Right AI Assistant Chat Handler
  const handleAiSendMessage = useCallback(
    async (
      prompt: string,
      mode: NonNullable<AiChatMessage['mode']>,
      includeCode: boolean
    ) => {
      const userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        mode,
        content: prompt,
        timestamp: shortTimeStr(),
        codeContextName: includeCode ? activeFile?.name : undefined
      };

      const nextHistory = [...aiMessages, userMsg];
      setAiMessages(nextHistory);
      setAiPanelOpen(true);
      setAiLoading(true);

      try {
        const res = await askGeminiAssistant({
          userPrompt: prompt,
          activeCode: activeFile?.content || '',
          activeFilename: activeFile?.name || 'main.py',
          includeCodeContext: includeCode,
          mode,
          history: nextHistory,
          model: settings.model
        });

        const assistantMsg: AiChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode,
          content: res.rawMarkdown,
          html: res.html,
          timestamp: shortTimeStr()
        };
        setAiMessages((prev) => [...prev, assistantMsg]);
        appendLog('AI CHAT', 'success', `Mode: ${mode}`, res.latencyMs);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setAiMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: msg,
            timestamp: shortTimeStr(),
            isError: true
          }
        ]);
        appendLog('AI CHAT', 'error', msg);
      } finally {
        setAiLoading(false);
      }
    },
    [aiMessages, activeFile, settings.model, appendLog]
  );

  // Share Snippet Handler
  const handleShareSnippet = useCallback(async () => {
    const code = activeFile?.content || '';
    if (!code.trim()) {
      notify('Editor is empty. Enter Python code before sharing.', 'warning');
      return;
    }

    const expiresAt = computeExpirationTimestamp(shareExpiration);
    const encoded = encodeBase64Url(code);
    let shareUrl = `${window.location.origin}/ide?code=${encoded}`;
    if (expiresAt !== null) {
      shareUrl += `&exp=${expiresAt}`;
    }

    window.history.replaceState(null, '', shareUrl);

    const newItem: SharedLinkItem = {
      id: String(Date.now()),
      url: shareUrl,
      codeSnippet: code,
      timestamp: shortTimeStr(),
      expiresAt,
      expirationOption: shareExpiration
    };

    setSharedLinks((prev) => {
      const filtered = prev.filter(
        (l) => l.url !== shareUrl && l.codeSnippet !== code
      );
      const updated = [newItem, ...filtered].slice(0, 15);
      saveSharedLinks(updated);
      return updated;
    });

    await copyTextToClipboard(shareUrl);
    const expMsg =
      shareExpiration === 'never'
        ? 'Never expires'
        : `Expires in ${shareExpiration}`;
    notify(`Shareable link copied! (${expMsg})`, 'success');
  }, [activeFile?.content, shareExpiration, notify]);

  const handleImportShareLink = useCallback(
    (rawUrl: string) => {
      const parsed = parseSharePayload(rawUrl);
      if (parsed.error || !parsed.code) {
        notify(parsed.error || 'Could not import share link.', 'warning');
        return;
      }

      updateActiveCode(parsed.code, true);
      const encoded = encodeBase64Url(parsed.code);
      let shareUrl = `${window.location.origin}/ide?code=${encoded}`;
      if (parsed.expiresAt !== null) {
        shareUrl += `&exp=${parsed.expiresAt}`;
      }
      window.history.replaceState(null, '', shareUrl);

      const expOpt = inferExpirationOption(parsed.expiresAt);
      const item: SharedLinkItem = {
        id: String(Date.now()),
        url: shareUrl,
        codeSnippet: parsed.code,
        timestamp: shortTimeStr(),
        expiresAt: parsed.expiresAt,
        expirationOption: expOpt
      };
      setSharedLinks((prev) => {
        const updated = [item, ...prev.filter((l) => l.url !== shareUrl)].slice(
          0,
          15
        );
        saveSharedLinks(updated);
        return updated;
      });
      notify('Shared snippet validated & loaded into editor!', 'success');
    },
    [updateActiveCode, notify]
  );

  // Workspace File Operations
  const handleCreateFile = useCallback(
    (rawName: string) => {
      const normalized = rawName.endsWith('.py') ? rawName : `${rawName}.py`;
      if (files.some((f) => f.name.toLowerCase() === normalized.toLowerCase())) {
        notify(`File ${normalized} already exists.`, 'warning');
        return;
      }
      const newFile: WorkspaceFile = {
        id: `file-${Date.now()}`,
        name: normalized,
        content: `# ${normalized}\n\ndef main():\n    print("Hello from ${normalized}")\n\n\nif __name__ == "__main__":\n    main()\n`,
        updatedAt: new Date().toISOString()
      };
      setFiles((prev) => [...prev, newFile]);
      setActiveFileId(newFile.id);
      notify(`Created ${normalized}`, 'success');
    },
    [files, notify]
  );

  const handleQuickCreateFile = useCallback(() => {
    const idx = files.length + 1;
    handleCreateFile(`script_${idx}.py`);
  }, [files.length, handleCreateFile]);

  const handleRenameFile = useCallback(
    (id: string, rawName: string) => {
      const normalized = rawName.endsWith('.py') ? rawName : `${rawName}.py`;
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: normalized } : f))
      );
      notify(`Renamed file to ${normalized}`, 'info');
    },
    [notify]
  );

  const handleDeleteFile = useCallback(
    (id: string) => {
      if (files.length <= 1) return;
      const remaining = files.filter((f) => f.id !== id);
      setFiles(remaining);
      if (activeFileId === id && remaining[0]) {
        setActiveFileId(remaining[0].id);
      }
      notify('File removed from workspace.', 'info');
    },
    [files, activeFileId, notify]
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const mod = isMac ? e.metaKey : e.ctrlKey;

      if (mod && e.key === '/') {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }
      if (mod && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
        return;
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleFormat();
        return;
      }
      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDebug();
        return;
      }
      if (mod && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        handleSuggestImprovements();
        return;
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handleProfilePerformance();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleRun,
    handleFormat,
    handleDebug,
    handleSuggestImprovements,
    handleProfilePerformance
  ]);

  // Drag Resizing Helpers
  const startResize = (
    axis: 'sidebar' | 'ai' | 'bottom',
    startEvent: React.MouseEvent
  ) => {
    startEvent.preventDefault();
    const startX = startEvent.clientX;
    const startY = startEvent.clientY;
    const origSidebar = sidebarWidth;
    const origAi = aiPanelWidth;
    const origBottom = bottomHeight;

    document.body.style.userSelect = 'none';

    const onMove = (ev: MouseEvent) => {
      if (axis === 'sidebar') {
        const next = Math.min(420, Math.max(220, origSidebar + (ev.clientX - startX)));
        setSidebarWidth(next);
      } else if (axis === 'ai') {
        const next = Math.min(520, Math.max(280, origAi - (ev.clientX - startX)));
        setAiPanelWidth(next);
      } else {
        const next = Math.min(520, Math.max(150, origBottom - (ev.clientY - startY)));
        setBottomHeight(next);
      }
    };

    const onUp = () => {
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleUpdateSettings = (patch: Partial<IdeSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveIdeSettings(next);
      return next;
    });
  };

  const apiConfigured = hasConfiguredApiKey();

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[var(--aq-bg)] text-[var(--aq-text)] aq-animate-enter">
      <IdeTopBar
        activeFile={activeFile}
        files={files}
        historyItems={historyItems}
        customSnippets={customSnippets}
        theme={theme}
        apiConfigured={apiConfigured}
        sidebarOpen={sidebarOpen}
        bottomPanelOpen={bottomPanelOpen}
        aiPanelOpen={aiPanelOpen}
        shareExpiration={shareExpiration}
        onShareExpirationChange={setShareExpiration}
        onNavigateHome={onNavigateHome}
        onToggleSidebar={() => {
          if (window.innerWidth < 1024) {
            setMobileView((v) => (v === 'files' ? 'editor' : 'files'));
          } else {
            setSidebarOpen((v) => !v);
          }
        }}
        onToggleBottomPanel={() => setBottomPanelOpen((v) => !v)}
        onToggleAiPanel={() => {
          if (window.innerWidth < 1024) {
            setMobileView((v) => (v === 'ai' ? 'editor' : 'ai'));
          } else {
            setAiPanelOpen((v) => !v);
          }
        }}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onShareSnippet={handleShareSnippet}
        onOpenDiff={() => setDiffOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenSettings={() => {
          setSidebarSection('settings');
          setSidebarOpen(true);
          if (window.innerWidth < 1024) setMobileView('files');
        }}
        onSelectFile={(id) => {
          setActiveFileId(id);
          setMobileView('editor');
        }}
        onLoadCodeIntoEditor={(code, label) => {
          updateActiveCode(code, true);
          setMobileView('editor');
          if (label) notify(`Loaded ${label} into ${activeFile.name}`, 'info');
        }}
      />

      {/* Mobile Compact Mode Switcher (< 1024px) */}
      <div className="flex shrink-0 items-center justify-around border-b border-[var(--aq-border)] bg-[var(--aq-surface)] px-2 py-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView('files')}
          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ${
            mobileView === 'files'
              ? 'bg-blue-500/15 text-blue-300'
              : 'text-[var(--aq-text-muted)]'
          }`}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Explorer</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('editor')}
          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ${
            mobileView === 'editor'
              ? 'bg-blue-500/15 text-blue-300'
              : 'text-[var(--aq-text-muted)]'
          }`}
        >
          <FileCode2 className="h-3.5 w-3.5" />
          <span>Editor &amp; Console</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView('ai')}
          className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold ${
            mobileView === 'ai'
              ? 'bg-violet-500/20 text-violet-300'
              : 'text-[var(--aq-text-muted)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Chat</span>
        </button>
      </div>

      {/* Main 3-Column IDE Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT SIDEBAR (Desktop resizable OR mobile full-panel view) */}
        {(sidebarOpen || mobileView === 'files') && (
          <div
            className={`${
              mobileView === 'files'
                ? 'flex w-full lg:hidden'
                : 'aq-sidebar-resizable hidden lg:flex lg:shrink-0'
            } min-h-0 border-r border-[var(--aq-border)]`}
            style={
              { '--aq-sidebar-w': `${sidebarWidth}px` } as React.CSSProperties
            }
          >
            <IdeSidebar
              activeSection={sidebarSection}
              onChangeSection={setSidebarSection}
              files={files}
              activeFileId={activeFileId}
              onSelectFile={(id) => {
                setActiveFileId(id);
                setMobileView('editor');
              }}
              onCreateFile={handleCreateFile}
              onRenameFile={handleRenameFile}
              onDeleteFile={handleDeleteFile}
              onLoadCode={(code, label) => {
                updateActiveCode(code, true);
                setMobileView('editor');
                if (label) notify(`Loaded ${label} into ${activeFile.name}`, 'info');
              }}
              onInsertCode={(snippetCode) => {
                const separator = activeFile.content.trim() ? '\n\n' : '';
                updateActiveCode(activeFile.content + separator + snippetCode, true);
                setMobileView('editor');
                notify('Inserted snippet into active file', 'success');
              }}
              customSnippets={customSnippets}
              onSaveCurrentAsSnippet={(title, description) => {
                if (!activeFile.content.trim()) {
                  notify('Editor is empty. Add code before saving a snippet.', 'warning');
                  return;
                }
                const item: SavedSnippet = {
                  id: `snip-${Date.now()}`,
                  title,
                  description,
                  code: activeFile.content,
                  createdAt: shortTimeStr(),
                  tags: ['python']
                };
                setCustomSnippets((prev) => {
                  const updated = [item, ...prev];
                  saveCustomSnippets(updated);
                  return updated;
                });
                notify(`Saved snippet "${title}"`, 'success');
              }}
              onDeleteSnippet={(id) => {
                setCustomSnippets((prev) => {
                  const updated = prev.filter((s) => s.id !== id);
                  saveCustomSnippets(updated);
                  return updated;
                });
              }}
              sharedLinks={sharedLinks}
              onImportShareLink={handleImportShareLink}
              onLoadSharedLink={(item) => {
                updateActiveCode(item.codeSnippet, true);
                window.history.replaceState(null, '', item.url);
                setMobileView('editor');
                notify('Loaded shared snippet into editor', 'success');
              }}
              onDeleteSharedLink={(id) => {
                setSharedLinks((prev) => {
                  const updated = prev.filter((l) => l.id !== id);
                  saveSharedLinks(updated);
                  return updated;
                });
              }}
              onClearSharedLinks={() => {
                setSharedLinks([]);
                saveSharedLinks([]);
              }}
              historyItems={historyItems}
              onClearHistory={() => {
                setHistoryItems([]);
                saveHistory([]);
              }}
              savedProjects={savedProjects}
              onSaveCurrentProject={(name, description) => {
                const proj: SavedProject = {
                  id: `proj-${Date.now()}`,
                  name,
                  description,
                  files: files.map((f) => ({ ...f })),
                  activeFileId,
                  savedAt: new Date().toLocaleDateString()
                };
                setSavedProjects((prev) => {
                  const updated = [proj, ...prev];
                  saveSavedProjects(updated);
                  return updated;
                });
                notify(`Saved project "${name}"`, 'success');
              }}
              onLoadProject={(proj) => {
                setFiles(proj.files);
                setActiveFileId(proj.activeFileId || proj.files[0]?.id);
                setMobileView('editor');
                notify(`Opened project "${proj.name}"`, 'success');
              }}
              onDeleteProject={(id) => {
                setSavedProjects((prev) => {
                  const updated = prev.filter((p) => p.id !== id);
                  saveSavedProjects(updated);
                  return updated;
                });
              }}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              theme={theme}
              onToggleTheme={() =>
                setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
              }
              envKeyPresent={hasEnvApiKey()}
              customKeyPresent={customKeySet}
              onSaveCustomKey={(k) => {
                saveCustomApiKey(k);
                setCustomKeySet(Boolean(k.trim()));
                notify(
                  k.trim()
                    ? 'Saved local Gemini session key.'
                    : 'Cleared local Gemini session key.',
                  'info'
                );
              }}
              onResetWorkspace={() => {
                setFiles(DEFAULT_WORKSPACE_FILES);
                setActiveFileId(DEFAULT_WORKSPACE_FILES[0].id);
                notify('Workspace files reset to defaults.', 'info');
              }}
              onNotify={notify}
              onCloseMobile={() => setMobileView('editor')}
            />
          </div>
        )}

        {/* Sidebar Horizontal Resize Handle */}
        {sidebarOpen && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize left sidebar"
            onMouseDown={(e) => startResize('sidebar', e)}
            className="hidden w-1 shrink-0 cursor-col-resize bg-transparent transition hover:bg-blue-500/60 lg:block"
          />
        )}

        {/* CENTER COLUMN: MAIN EDITOR + RESIZABLE BOTTOM PANEL */}
        <div
          className={`${
            mobileView === 'editor' ? 'flex' : 'hidden lg:flex'
          } min-h-0 min-w-0 flex-1 flex-col overflow-hidden`}
        >
          <div className="flex min-h-[220px] flex-1 flex-col overflow-hidden">
            <CodeEditorPanel
              files={files}
              activeFile={activeFile}
              settings={settings}
              metrics={metrics}
              autoSaveState={autoSaveState}
              isRunning={isRunning}
              isFormatting={isFormatting}
              isProfiling={isProfiling}
              isSuggesting={isSuggesting}
              isGeneratingTests={isGeneratingTests}
              onSelectFile={setActiveFileId}
              onCreateFilePrompt={handleQuickCreateFile}
              onCodeChange={(nextCode) => updateActiveCode(nextCode, false)}
              onRun={() => handleRun()}
              onFormat={handleFormat}
              onDebug={() => handleDebug()}
              onClear={() => {
                updateActiveCode('', true);
                notify(`Cleared ${activeFile.name}`, 'info');
              }}
              onSuggest={handleSuggestImprovements}
              onProfile={handleProfilePerformance}
              onGenerateTests={handleGenerateTests}
              onOpenDiff={() => setDiffOpen(true)}
              onNotify={notify}
            />
          </div>

          {/* Vertical Resize Handle + Bottom Panel */}
          {bottomPanelOpen ? (
            <>
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize bottom output panel"
                onMouseDown={(e) => startResize('bottom', e)}
                className="hidden h-1.5 shrink-0 cursor-row-resize border-t border-[var(--aq-border)] bg-transparent transition hover:bg-blue-500/50 lg:block"
              />
              <div
                className="aq-bottom-resizable h-[260px] shrink-0 overflow-hidden"
                style={
                  { '--aq-bottom-h': `${bottomHeight}px` } as React.CSSProperties
                }
              >
                <BottomOutputPanel
                  activeTab={bottomTab}
                  onChangeTab={setBottomTab}
                  runs={runs}
                  logs={logs}
                  lintWarnings={metrics.lintWarnings}
                  latestTestSuite={latestTestSuite}
                  terminalTheme={settings.terminalTheme}
                  onTerminalThemeChange={(t: TerminalTheme) =>
                    handleUpdateSettings({ terminalTheme: t })
                  }
                  onRunTerminalPrompt={(cmd) => handleRun(cmd, 'terminal')}
                  onApplyCode={(code) => {
                    updateActiveCode(code, true);
                    notify(`Applied code to ${activeFile.name}`, 'success');
                  }}
                  onDebugCode={(code) => handleDebug(code)}
                  onRunCode={(code) => handleRun(code, 'output')}
                  onFixErrorWithAi={(errText) => {
                    setAiPanelOpen(true);
                    setMobileView('ai');
                    handleAiSendMessage(
                      `Fix the following issue in my Python code:\n\n${errText}`,
                      'bugs',
                      true
                    );
                  }}
                  onGenerateTests={handleGenerateTests}
                  onRunTestsInSandbox={handleRunTestsInSandbox}
                  onClearOutputs={() => setRuns([])}
                  onClearLogs={() => setLogs([])}
                  onCollapse={() => setBottomPanelOpen(false)}
                  onNotify={notify}
                />
              </div>
            </>
          ) : (
            <div className="hidden h-8 shrink-0 items-center justify-between border-t border-[var(--aq-border)] bg-[var(--aq-surface)] px-3 lg:flex">
              <span className="text-[11px] font-medium text-[var(--aq-text-muted)]">
                Bottom Panel Collapsed
              </span>
              <button
                type="button"
                onClick={() => setBottomPanelOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Restore Terminal &amp; Output</span>
              </button>
            </div>
          )}
        </div>

        {/* AI Assistant Horizontal Resize Handle */}
        {aiPanelOpen && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize AI assistant panel"
            onMouseDown={(e) => startResize('ai', e)}
            className="hidden w-1 shrink-0 cursor-col-resize bg-transparent transition hover:bg-violet-500/60 lg:block"
          />
        )}

        {/* RIGHT AI ASSISTANT PANEL */}
        {(aiPanelOpen || mobileView === 'ai') && (
          <div
            className={`${
              mobileView === 'ai'
                ? 'flex w-full lg:hidden'
                : 'aq-ai-resizable hidden lg:flex lg:shrink-0'
            } min-h-0 border-l border-[var(--aq-border)]`}
            style={{ '--aq-ai-w': `${aiPanelWidth}px` } as React.CSSProperties}
          >
            <AiAssistantPanel
              activeFilename={activeFile.name}
              messages={aiMessages}
              loading={aiLoading}
              onSendMessage={handleAiSendMessage}
              onClearChat={() => setAiMessages([])}
              onApplyCode={(code) => {
                updateActiveCode(code, true);
                setMobileView('editor');
                notify(`Applied AI code to ${activeFile.name}`, 'success');
              }}
              onDebugCode={(code) => handleDebug(code)}
              onRunCode={(code) => {
                setMobileView('editor');
                handleRun(code, 'output');
              }}
              onClose={() => {
                setAiPanelOpen(false);
                setMobileView('editor');
              }}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <DebugTraceModal
        open={debugOpen}
        loading={debugLoading}
        sourceCode={debugSourceCode}
        steps={debugSteps}
        onClose={() => setDebugOpen(false)}
      />

      <DiffModal
        open={diffOpen}
        previousSnippet={lastExecutedSnippet}
        currentSnippet={activeFile?.content || ''}
        onClose={() => setDiffOpen(false)}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
    </div>
  );
};
