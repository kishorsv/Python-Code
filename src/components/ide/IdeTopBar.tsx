import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  FileCode2,
  GitCompare,
  Home,
  Keyboard,
  Moon,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Search,
  Share2,
  Sparkles,
  Sun
} from 'lucide-react';
import { QUICK_PRESETS, QuickPreset } from '../../data/presets';
import {
  AppTheme,
  HistoryItem,
  SavedSnippet,
  ShareExpirationOption,
  WorkspaceFile
} from '../../types/ide';
import { AqenixLogo } from '../common/AqenixLogo';

interface IdeTopBarProps {
  activeFile: WorkspaceFile;
  files: WorkspaceFile[];
  historyItems: HistoryItem[];
  customSnippets: SavedSnippet[];
  theme: AppTheme;
  apiConfigured: boolean;
  sidebarOpen: boolean;
  bottomPanelOpen: boolean;
  aiPanelOpen: boolean;
  shareExpiration: ShareExpirationOption;
  onShareExpirationChange: (val: ShareExpirationOption) => void;
  onNavigateHome: () => void;
  onToggleSidebar: () => void;
  onToggleBottomPanel: () => void;
  onToggleAiPanel: () => void;
  onToggleTheme: () => void;
  onShareSnippet: () => void;
  onOpenDiff: () => void;
  onOpenShortcuts: () => void;
  onOpenSettings: () => void;
  onSelectFile: (id: string) => void;
  onLoadCodeIntoEditor: (code: string, label?: string) => void;
}

export const IdeTopBar: React.FC<IdeTopBarProps> = ({
  activeFile,
  files,
  historyItems,
  customSnippets,
  theme,
  apiConfigured,
  sidebarOpen,
  bottomPanelOpen,
  aiPanelOpen,
  shareExpiration,
  onShareExpirationChange,
  onNavigateHome,
  onToggleSidebar,
  onToggleBottomPanel,
  onToggleAiPanel,
  onToggleTheme,
  onShareSnippet,
  onOpenDiff,
  onOpenShortcuts,
  onOpenSettings,
  onSelectFile,
  onLoadCodeIntoEditor
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedFiles = files.filter((f) => f.name.toLowerCase().includes(q));
    const matchedPresets: QuickPreset[] = QUICK_PRESETS.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
    const matchedSnippets = customSnippets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
    );
    const matchedHistory = historyItems.filter((h) =>
      h.text.toLowerCase().includes(q)
    );

    return {
      files: matchedFiles.slice(0, 4),
      presets: matchedPresets.slice(0, 4),
      snippets: matchedSnippets.slice(0, 4),
      history: matchedHistory.slice(0, 4)
    };
  }, [searchQuery, files, customSnippets, historyItems]);

  const hasMatches =
    searchResults &&
    (searchResults.files.length > 0 ||
      searchResults.presets.length > 0 ||
      searchResults.snippets.length > 0 ||
      searchResults.history.length > 0);

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--aq-border)] bg-[var(--aq-bg-elevated)]/95 px-3 backdrop-blur-xl sm:px-4">
      {/* Left Brand + Home + File Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          title="Toggle Sidebar"
          className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition ${
            sidebarOpen
              ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
              : 'border-[var(--aq-border)] bg-white/[0.03] text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          title="Return to AQENIX Homepage"
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg pr-1 transition hover:opacity-90"
        >
          <AqenixLogo compact />
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          className="hidden h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--aq-border)] bg-white/[0.02] px-2.5 text-xs font-medium text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)] sm:inline-flex"
          title="Back to Home"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Home</span>
        </button>

        <div className="hidden items-center gap-1.5 text-xs text-[var(--aq-text-muted)] xl:flex">
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <span>Python 3.11</span>
          <ChevronRight className="h-3.5 w-3.5 opacity-50" />
          <span className="truncate font-mono font-semibold text-[var(--aq-text)]">
            {activeFile.name}
          </span>
        </div>
      </div>

      {/* Center Quick Search */}
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--aq-text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
          placeholder="Search files, examples, snippets, or history..."
          aria-label="Search workspace files, examples, snippets, and history"
          className="h-9 w-full rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] pl-9 pr-3 text-xs text-[var(--aq-text)] placeholder:text-[var(--aq-text-muted)] transition focus:border-blue-400/60"
        />

        {searchFocused && searchResults && (
          <div className="absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-xl border border-[var(--aq-border-strong)] bg-[var(--aq-bg-elevated)] p-2 shadow-2xl">
            {!hasMatches ? (
              <div className="px-3 py-4 text-center text-xs text-[var(--aq-text-muted)]">
                No matching files, examples, or history items.
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.files.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                      Workspace Files
                    </div>
                    {searchResults.files.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onMouseDown={() => {
                          onSelectFile(f.id);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[var(--aq-text)] hover:bg-blue-500/15"
                      >
                        <FileCode2 className="h-3.5 w-3.5 text-blue-400" />
                        <span className="font-mono">{f.name}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.presets.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                      Quick Examples
                    </div>
                    {searchResults.presets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onMouseDown={() => {
                          onLoadCodeIntoEditor(p.code, p.label);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[var(--aq-text)] hover:bg-blue-500/15"
                      >
                        <span>{p.label}</span>
                        <span className="text-[10px] text-[var(--aq-text-muted)]">
                          {p.category}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.snippets.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                      Saved Snippets
                    </div>
                    {searchResults.snippets.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onMouseDown={() => {
                          onLoadCodeIntoEditor(s.code, s.title);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[var(--aq-text)] hover:bg-blue-500/15"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                        <span>{s.title}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.history.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--aq-text-muted)]">
                      Execution History
                    </div>
                    {searchResults.history.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onMouseDown={() => {
                          onLoadCodeIntoEditor(h.text, 'History snapshot');
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[var(--aq-text)] hover:bg-blue-500/15"
                      >
                        <span className="truncate font-mono">
                          {h.text.split('\n')[0]}
                        </span>
                        <span className="shrink-0 text-[10px] text-[var(--aq-text-muted)]">
                          {h.timestamp}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Toolbar */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Share Group */}
        <div className="hidden items-center overflow-hidden rounded-lg border border-[var(--aq-border)] bg-[var(--aq-surface)] lg:flex">
          <div className="relative flex items-center border-r border-[var(--aq-border)]">
            <Clock className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-[var(--aq-text-muted)]" />
            <select
              aria-label="Share link expiration"
              value={shareExpiration}
              onChange={(e) =>
                onShareExpirationChange(e.target.value as ShareExpirationOption)
              }
              className="h-8 bg-transparent pl-1.5 pr-2 text-[11px] font-semibold text-[var(--aq-text-secondary)] focus:outline-none"
            >
              <option value="24h" className="bg-[#0e1322] text-slate-100">
                24h
              </option>
              <option value="1h" className="bg-[#0e1322] text-slate-100">
                1h
              </option>
              <option value="7d" className="bg-[#0e1322] text-slate-100">
                7d
              </option>
              <option value="never" className="bg-[#0e1322] text-slate-100">
                Never
              </option>
            </select>
          </div>
          <button
            type="button"
            onClick={onShareSnippet}
            title="Create shareable Base64 snippet URL"
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-semibold text-[var(--aq-text)] transition hover:bg-white/[0.06]"
          >
            <Share2 className="h-3.5 w-3.5 text-blue-400" />
            <span>Share</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenDiff}
          title="Compare Diff with Last Execution"
          className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-xs font-semibold text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)] sm:inline-flex"
        >
          <GitCompare className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Diff</span>
        </button>

        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard Shortcuts (Ctrl+/)"
          className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--aq-border)] bg-white/[0.03] px-2.5 text-xs font-semibold text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)] sm:inline-flex"
        >
          <Keyboard className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleBottomPanel}
          aria-label={bottomPanelOpen ? 'Hide bottom panel' : 'Show bottom panel'}
          title="Toggle Bottom Panel"
          className={`hidden h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition lg:inline-flex ${
            bottomPanelOpen
              ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
              : 'border-[var(--aq-border)] bg-white/[0.03] text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]'
          }`}
        >
          <PanelBottom className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleAiPanel}
          aria-label={aiPanelOpen ? 'Hide AI assistant' : 'Show AI assistant'}
          title="Toggle AI Assistant Panel"
          className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
            aiPanelOpen
              ? 'border-violet-500/45 bg-violet-500/20 text-violet-200'
              : 'border-[var(--aq-border)] bg-white/[0.03] text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]'
          }`}
        >
          <PanelRight className="h-4 w-4" />
          <span className="hidden sm:inline">AI</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title="Toggle Light / Dark Theme"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--aq-border)] bg-white/[0.03] text-[var(--aq-text-secondary)] transition hover:text-[var(--aq-text)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title={
            apiConfigured
              ? 'Gemini 3.6 Engine Connected'
              : 'Configure Gemini API Key in Settings'
          }
          className={`hidden h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold sm:inline-flex ${
            apiConfigured
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              apiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <span className="hidden xl:inline">
            {apiConfigured ? 'Gemini 3.6' : 'Key Setup'}
          </span>
        </button>
      </div>
    </header>
  );
};
