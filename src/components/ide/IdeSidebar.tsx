import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FilePlus2,
  FolderArchive,
  FolderOpen,
  History,
  KeyRound,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { QUICK_PRESETS } from '../../data/presets';
import {
  AppTheme,
  HistoryItem,
  IdeSettings,
  SavedProject,
  SavedSnippet,
  SharedLinkItem,
  SidebarSection,
  TerminalTheme,
  WorkspaceFile
} from '../../types/ide';
import { copyTextToClipboard, downloadPythonFile, downloadTextFile } from '../../utils/fileActions';
import { formatTimeRemaining } from '../../utils/share';

interface IdeSidebarProps {
  activeSection: SidebarSection;
  onChangeSection: (section: SidebarSection) => void;
  files: WorkspaceFile[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  onCreateFile: (name: string) => void;
  onRenameFile: (id: string, name: string) => void;
  onDeleteFile: (id: string) => void;
  onLoadCode: (code: string, label?: string) => void;
  onInsertCode: (code: string) => void;
  customSnippets: SavedSnippet[];
  onSaveCurrentAsSnippet: (title: string, description: string) => void;
  onDeleteSnippet: (id: string) => void;
  sharedLinks: SharedLinkItem[];
  onImportShareLink: (rawUrl: string) => void;
  onLoadSharedLink: (item: SharedLinkItem) => void;
  onDeleteSharedLink: (id: string) => void;
  onClearSharedLinks: () => void;
  historyItems: HistoryItem[];
  onClearHistory: () => void;
  savedProjects: SavedProject[];
  onSaveCurrentProject: (name: string, description: string) => void;
  onLoadProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => void;
  settings: IdeSettings;
  onUpdateSettings: (next: Partial<IdeSettings>) => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  envKeyPresent: boolean;
  customKeyPresent: boolean;
  onSaveCustomKey: (key: string) => void;
  onResetWorkspace: () => void;
  onNotify: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onCloseMobile?: () => void;
}

const SIDEBAR_ITEMS: {
  id: SidebarSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'explorer', label: 'File Explorer', icon: FileCode2 },
  { id: 'snippets', label: 'Code Snippets', icon: Code2 },
  { id: 'history', label: 'Execution History', icon: History },
  { id: 'projects', label: 'Saved Projects', icon: FolderArchive },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const IdeSidebar: React.FC<IdeSidebarProps> = ({
  activeSection,
  onChangeSection,
  files,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
  onLoadCode,
  onInsertCode,
  customSnippets,
  onSaveCurrentAsSnippet,
  onDeleteSnippet,
  sharedLinks,
  onImportShareLink,
  onLoadSharedLink,
  onDeleteSharedLink,
  onClearSharedLinks,
  historyItems,
  onClearHistory,
  savedProjects,
  onSaveCurrentProject,
  onLoadProject,
  onDeleteProject,
  settings,
  onUpdateSettings,
  theme,
  onToggleTheme,
  envKeyPresent,
  customKeyPresent,
  onSaveCustomKey,
  onResetWorkspace,
  onNotify,
  onCloseMobile
}) => {
  const [newFileName, setNewFileName] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const [snippetTitle, setSnippetTitle] = useState('');
  const [snippetDesc, setSnippetDesc] = useState('');
  const [manualShareUrl, setManualShareUrl] = useState('');

  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  const [customKeyDraft, setCustomKeyDraft] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    onCreateFile(newFileName.trim());
    setNewFileName('');
    setShowNewFileInput(false);
  };

  const handleRenameSubmit = (id: string) => {
    if (renameValue.trim()) {
      onRenameFile(id, renameValue.trim());
    }
    setRenamingId(null);
  };

  return (
    <aside
      aria-label="IDE Left Sidebar"
      className="flex h-full w-full overflow-hidden bg-[var(--aq-bg-elevated)]"
    >
      {/* Activity Icon Rail */}
      <nav
        aria-label="Sidebar Sections"
        className="flex w-12 shrink-0 flex-col items-center gap-1.5 border-r border-[var(--aq-border)] bg-[var(--aq-surface)] py-3"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-pressed={active}
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition ${
                active
                  ? 'bg-blue-500/15 text-blue-400'
                  : 'text-[var(--aq-text-muted)] hover:bg-white/[0.05] hover:text-[var(--aq-text)]'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-blue-400" />
              )}
              <Icon className="h-[18px] w-[18px]" />
            </button>
          );
        })}
      </nav>

      {/* Drawer Panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--aq-border)] px-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--aq-text-secondary)]">
            {SIDEBAR_ITEMS.find((i) => i.id === activeSection)?.label}
          </span>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded-md p-1 text-[var(--aq-text-muted)] hover:text-[var(--aq-text)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {/* FILE EXPLORER */}
          {activeSection === 'explorer' && (
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                    Workspace Files ({files.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowNewFileInput((v) => !v)}
                    title="New Python File"
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--aq-border)] bg-white/[0.04] px-2 text-[11px] font-semibold text-[var(--aq-text)] hover:border-blue-400/50"
                  >
                    <FilePlus2 className="h-3.5 w-3.5 text-blue-400" />
                    <span>New</span>
                  </button>
                </div>

                {showNewFileInput && (
                  <form onSubmit={handleCreateSubmit} className="mb-2.5 flex gap-1.5">
                    <input
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="script.py"
                      autoFocus
                      className="h-8 min-w-0 flex-1 rounded-lg border border-blue-400/50 bg-[var(--aq-surface)] px-2.5 font-mono text-xs text-[var(--aq-text)]"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center justify-center rounded-lg bg-blue-600 px-2.5 text-xs font-semibold text-white"
                    >
                      Add
                    </button>
                  </form>
                )}

                <div className="space-y-1">
                  {files.map((file) => {
                    const isActive = file.id === activeFileId;
                    const isRenaming = renamingId === file.id;
                    return (
                      <div
                        key={file.id}
                        className={`group flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 transition ${
                          isActive
                            ? 'border-blue-500/35 bg-blue-500/12 text-[var(--aq-text)]'
                            : 'border-transparent text-[var(--aq-text-secondary)] hover:bg-white/[0.04] hover:text-[var(--aq-text)]'
                        }`}
                      >
                        {isRenaming ? (
                          <div className="flex flex-1 items-center gap-1">
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleRenameSubmit(file.id);
                                if (e.key === 'Escape') setRenamingId(null);
                              }}
                              autoFocus
                              className="h-6 min-w-0 flex-1 rounded border border-blue-400 bg-[var(--aq-bg)] px-1.5 font-mono text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleRenameSubmit(file.id)}
                              className="text-emerald-400"
                              aria-label="Save filename"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onSelectFile(file.id);
                                onCloseMobile?.();
                              }}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                            >
                              <FileCode2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isActive ? 'text-blue-400' : 'text-[var(--aq-text-muted)]'
                                }`}
                              />
                              <span className="truncate font-mono text-xs font-medium">
                                {file.name}
                              </span>
                            </button>

                            <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId(file.id);
                                  setRenameValue(file.name);
                                }}
                                title="Rename file"
                                aria-label={`Rename ${file.name}`}
                                className="rounded p-1 text-[var(--aq-text-muted)] hover:bg-white/10 hover:text-[var(--aq-text)]"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadPythonFile(file.content, file.name)}
                                title={`Download ${file.name}`}
                                aria-label={`Download ${file.name}`}
                                className="rounded p-1 text-[var(--aq-text-muted)] hover:bg-white/10 hover:text-[var(--aq-text)]"
                              >
                                <Download className="h-3 w-3" />
                              </button>
                              {files.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteFile(file.id)}
                                  title="Delete file"
                                  aria-label={`Delete ${file.name}`}
                                  className="rounded p-1 text-[var(--aq-text-muted)] hover:bg-rose-500/15 hover:text-rose-400"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Built-in Quick Examples */}
              <div className="border-t border-[var(--aq-border)] pt-4">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                  Quick Python Examples
                </div>
                <div className="space-y-1.5">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onLoadCode(preset.code, preset.label);
                        onCloseMobile?.();
                      }}
                      className="w-full cursor-pointer rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-2.5 text-left transition hover:border-blue-400/40 hover:bg-blue-500/[0.06]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--aq-text)]">
                          {preset.label}
                        </span>
                        <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-[var(--aq-text-muted)]">
                          {preset.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[var(--aq-text-muted)]">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CODE SNIPPETS & SHARED LINKS */}
          {activeSection === 'snippets' && (
            <div className="space-y-5">
              {/* Save Snippet Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!snippetTitle.trim()) return;
                  onSaveCurrentAsSnippet(snippetTitle.trim(), snippetDesc.trim());
                  setSnippetTitle('');
                  setSnippetDesc('');
                }}
                className="space-y-2 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--aq-text)]">
                  <Bookmark className="h-3.5 w-3.5 text-blue-400" />
                  <span>Save Active File as Snippet</span>
                </div>
                <input
                  type="text"
                  value={snippetTitle}
                  onChange={(e) => setSnippetTitle(e.target.value)}
                  placeholder="Snippet title (e.g. Binary Search)"
                  className="h-8 w-full rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2.5 text-xs text-[var(--aq-text)]"
                />
                <input
                  type="text"
                  value={snippetDesc}
                  onChange={(e) => setSnippetDesc(e.target.value)}
                  placeholder="Optional short note..."
                  className="h-8 w-full rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2.5 text-xs text-[var(--aq-text)]"
                />
                <button
                  type="submit"
                  className="aq-primary-btn inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save Snippet</span>
                </button>
              </form>

              {/* Saved Custom Snippets */}
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                  Saved Snippets ({customSnippets.length})
                </div>
                {customSnippets.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--aq-border)] p-3 text-center text-xs text-[var(--aq-text-muted)]">
                    No saved snippets yet. Save reusable Python functions above.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customSnippets.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[var(--aq-text)]">
                              {s.title}
                            </div>
                            {s.description && (
                              <p className="mt-0.5 text-[11px] text-[var(--aq-text-muted)]">
                                {s.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteSnippet(s.id)}
                            aria-label={`Delete snippet ${s.title}`}
                            className="rounded p-1 text-[var(--aq-text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onLoadCode(s.code, s.title);
                              onCloseMobile?.();
                            }}
                            className="flex-1 rounded-md border border-blue-500/35 bg-blue-500/15 py-1 text-[11px] font-semibold text-blue-300 hover:bg-blue-500/25"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onInsertCode(s.code);
                              onCloseMobile?.();
                            }}
                            className="flex-1 rounded-md border border-[var(--aq-border)] bg-white/[0.04] py-1 text-[11px] font-semibold text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]"
                          >
                            Insert
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Shared Links Manager */}
              <div className="border-t border-[var(--aq-border)] pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                    <Link2 className="h-3.5 w-3.5" />
                    Shared Links ({sharedLinks.length})
                  </span>
                  {sharedLinks.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSharedLinks}
                      className="text-[11px] font-semibold text-rose-400 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!manualShareUrl.trim()) return;
                    onImportShareLink(manualShareUrl);
                    setManualShareUrl('');
                  }}
                  className="mb-3 flex gap-1.5"
                >
                  <input
                    type="text"
                    value={manualShareUrl}
                    onChange={(e) => setManualShareUrl(e.target.value)}
                    placeholder="Paste share URL (?code=...)"
                    className="h-8 min-w-0 flex-1 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-surface)] px-2.5 text-xs text-[var(--aq-text)]"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-2.5 text-[11px] font-semibold text-white hover:bg-blue-500"
                  >
                    Import
                  </button>
                </form>

                {sharedLinks.length === 0 ? (
                  <p className="text-xs text-[var(--aq-text-muted)]">
                    No shared snippet links generated yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sharedLinks.map((item) => {
                      const exp = formatTimeRemaining(item.expiresAt);
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span
                              className={`rounded px-1.5 py-0.5 font-semibold ${
                                exp.isExpired
                                  ? 'bg-rose-500/15 text-rose-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              }`}
                            >
                              {exp.text}
                            </span>
                            <span className="text-[var(--aq-text-muted)]">
                              {item.timestamp}
                            </span>
                          </div>
                          <div className="mt-1.5 truncate font-mono text-[11px] text-[var(--aq-text)]">
                            {item.codeSnippet.split('\n')[0]}
                          </div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={exp.isExpired}
                              onClick={() => onLoadSharedLink(item)}
                              className="flex-1 rounded-md border border-[var(--aq-border)] bg-white/[0.04] py-1 text-[11px] font-semibold text-[var(--aq-text)] disabled:opacity-40"
                            >
                              Load
                            </button>
                            <button
                              type="button"
                              disabled={exp.isExpired}
                              onClick={async () => {
                                const ok = await copyTextToClipboard(item.url);
                                if (ok) onNotify('Share link copied to clipboard!', 'success');
                              }}
                              aria-label="Copy share URL"
                              className="rounded-md border border-[var(--aq-border)] p-1 text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)] disabled:opacity-40"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSharedLink(item.id)}
                              aria-label="Delete shared link"
                              className="rounded-md border border-[var(--aq-border)] p-1 text-[var(--aq-text-muted)] hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* EXECUTION HISTORY */}
          {activeSection === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                  Recent Runs ({historyItems.length}/10)
                </span>
                {historyItems.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-[11px] font-semibold text-rose-400 hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {historyItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--aq-border)] p-4 text-center text-xs text-[var(--aq-text-muted)]">
                  No execution history yet. Run any Python script or prompt to record it here.
                </div>
              ) : (
                <div className="space-y-2">
                  {historyItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onLoadCode(item.text, `History #${idx + 1}`);
                        onCloseMobile?.();
                      }}
                      className="w-full cursor-pointer rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-2.5 text-left transition hover:border-blue-400/40"
                    >
                      <div className="flex items-center justify-between text-[10px] text-[var(--aq-text-muted)]">
                        <span className="font-mono font-bold text-blue-400">
                          #{idx + 1} {item.filename ? `• ${item.filename}` : ''}
                        </span>
                        <span>
                          {item.latencyMs ? `${item.latencyMs}ms • ` : ''}
                          {item.timestamp}
                        </span>
                      </div>
                      <pre className="mt-1.5 line-clamp-3 overflow-hidden whitespace-pre-wrap font-mono text-[11px] text-[var(--aq-text)]">
                        {item.text}
                      </pre>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED PROJECTS */}
          {activeSection === 'projects' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!projectName.trim()) return;
                  onSaveCurrentProject(projectName.trim(), projectDesc.trim());
                  setProjectName('');
                  setProjectDesc('');
                }}
                className="space-y-2 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--aq-text)]">
                  <FolderArchive className="h-3.5 w-3.5 text-violet-400" />
                  <span>Snapshot Workspace as Project</span>
                </div>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Project name (e.g. Data Pipeline)"
                  className="h-8 w-full rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2.5 text-xs text-[var(--aq-text)]"
                />
                <input
                  type="text"
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="Optional description..."
                  className="h-8 w-full rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2.5 text-xs text-[var(--aq-text)]"
                />
                <button
                  type="submit"
                  className="aq-primary-btn inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save Project ({files.length} files)</span>
                </button>
              </form>

              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--aq-text-muted)]">
                  Saved Projects ({savedProjects.length})
                </div>

                {savedProjects.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--aq-border)] p-4 text-center text-xs text-[var(--aq-text-muted)]">
                    Save your multi-file Python workspace here to switch between projects seamlessly.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {savedProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[var(--aq-text)]">
                              {proj.name}
                            </div>
                            <div className="mt-0.5 text-[10px] text-[var(--aq-text-muted)]">
                              {proj.files.length} file(s) • {proj.savedAt}
                            </div>
                            {proj.description && (
                              <p className="mt-1 text-[11px] text-[var(--aq-text-secondary)]">
                                {proj.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(proj.id)}
                            aria-label={`Delete project ${proj.name}`}
                            className="rounded p-1 text-[var(--aq-text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onLoadProject(proj);
                              onCloseMobile?.();
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-blue-500/35 bg-blue-500/15 py-1 text-[11px] font-semibold text-blue-300 hover:bg-blue-500/25"
                          >
                            <FolderOpen className="h-3 w-3" />
                            <span>Open</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadTextFile(
                                JSON.stringify(proj, null, 2),
                                `${proj.name.toLowerCase().replace(/\s+/g, '-')}.aqenix.json`,
                                'application/json'
                              )
                            }
                            className="inline-flex items-center justify-center gap-1 rounded-md border border-[var(--aq-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--aq-text-secondary)] hover:text-[var(--aq-text)]"
                          >
                            <Download className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeSection === 'settings' && (
            <div className="space-y-4 text-xs">
              <div className="space-y-3 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3">
                <div className="font-bold text-[var(--aq-text)]">Editor Preferences</div>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Font Size</span>
                  <select
                    value={settings.fontSize}
                    onChange={(e) =>
                      onUpdateSettings({ fontSize: Number(e.target.value) })
                    }
                    className="h-8 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2 text-xs text-[var(--aq-text)]"
                  >
                    {[12, 13, 14, 15, 16, 18].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}px
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Tab Indentation</span>
                  <select
                    value={settings.tabSize}
                    onChange={(e) =>
                      onUpdateSettings({
                        tabSize: Number(e.target.value) as 2 | 4
                      })
                    }
                    className="h-8 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2 text-xs text-[var(--aq-text)]"
                  >
                    <option value={4}>4 spaces (PEP 8)</option>
                    <option value={2}>2 spaces</option>
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Line Numbers</span>
                  <input
                    type="checkbox"
                    checked={settings.showLineNumbers}
                    onChange={(e) =>
                      onUpdateSettings({ showLineNumbers: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Word Wrap</span>
                  <input
                    type="checkbox"
                    checked={settings.wordWrap}
                    onChange={(e) =>
                      onUpdateSettings({ wordWrap: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Auto-Save (2s)</span>
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) =>
                      onUpdateSettings({ autoSave: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-500"
                  />
                </label>
              </div>

              <div className="space-y-3 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3">
                <div className="font-bold text-[var(--aq-text)]">Appearance</div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">IDE Theme</span>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--aq-text)]"
                  >
                    {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </button>
                </div>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-[var(--aq-text-secondary)]">Terminal Theme</span>
                  <select
                    value={settings.terminalTheme}
                    onChange={(e) =>
                      onUpdateSettings({
                        terminalTheme: e.target.value as TerminalTheme
                      })
                    }
                    className="h-8 rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2 text-xs text-[var(--aq-text)]"
                  >
                    <option value="default">Default Dark</option>
                    <option value="monokai">Monokai</option>
                    <option value="dracula">Dracula</option>
                    <option value="solarized">Solarized Dark</option>
                    <option value="nord">Nord</option>
                    <option value="github-light">GitHub Light</option>
                  </select>
                </label>
              </div>

              <div className="space-y-3 rounded-xl border border-[var(--aq-border)] bg-[var(--aq-surface)] p-3">
                <div className="flex items-center gap-1.5 font-bold text-[var(--aq-text)]">
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                  <span>Gemini Engine</span>
                </div>

                <label className="block space-y-1">
                  <span className="text-[var(--aq-text-secondary)]">Model ID</span>
                  <input
                    type="text"
                    value={settings.model}
                    onChange={(e) =>
                      onUpdateSettings({
                        model: e.target.value || 'gemini-3.6-flash'
                      })
                    }
                    className="h-8 w-full rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] px-2.5 font-mono text-xs text-[var(--aq-text)]"
                  />
                </label>

                <div className="rounded-lg border border-[var(--aq-border)] bg-[var(--aq-bg)] p-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <KeyRound className="h-3.5 w-3.5 text-blue-400" />
                    <span
                      className={
                        envKeyPresent
                          ? 'text-emerald-400'
                          : customKeyPresent
                            ? 'text-blue-300'
                            : 'text-amber-300'
                      }
                    >
                      {envKeyPresent
                        ? 'Workspace Environment Key Connected'
                        : customKeyPresent
                          ? 'Browser Session Key Configured'
                          : 'No API Key Detected'}
                    </span>
                  </div>

                  {!envKeyPresent && (
                    <div className="mt-2 space-y-1.5">
                      <input
                        type="password"
                        value={customKeyDraft}
                        onChange={(e) => setCustomKeyDraft(e.target.value)}
                        placeholder={
                          customKeyPresent
                            ? 'Enter new key to replace...'
                            : 'Paste local Gemini API key...'
                        }
                        className="h-8 w-full rounded-md border border-[var(--aq-border)] bg-[var(--aq-surface)] px-2 font-mono text-xs text-[var(--aq-text)]"
                      />
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (customKeyDraft.trim()) {
                              onSaveCustomKey(customKeyDraft);
                              setCustomKeyDraft('');
                            }
                          }}
                          className="flex-1 rounded-md bg-blue-600 py-1 text-[11px] font-semibold text-white"
                        >
                          Save Local Key
                        </button>
                        {customKeyPresent && (
                          <button
                            type="button"
                            onClick={() => onSaveCustomKey('')}
                            className="rounded-md border border-rose-500/35 px-2 py-1 text-[11px] font-semibold text-rose-300"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onResetWorkspace}
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Default Workspace Files</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
