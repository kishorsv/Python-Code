import { DEFAULT_WORKSPACE_FILES } from '../data/presets';
import {
  AppTheme,
  HistoryItem,
  IdeSettings,
  SavedProject,
  SavedSnippet,
  SharedLinkItem,
  TerminalTheme,
  WorkspaceFile
} from '../types/ide';

// Preserved legacy localStorage keys so existing user data is never lost
export const HISTORY_STORAGE_KEY = 'gemini_sandbox_history';
export const SHARED_LINKS_STORAGE_KEY = 'gemini_sandbox_shared_links';
export const THEME_STORAGE_KEY = 'gemini_sandbox_theme';
export const CODE_DRAFT_STORAGE_KEY = 'python_runner_code_draft';
export const TERMINAL_THEME_STORAGE_KEY = 'terminal_theme';

// New AQENIX IDE storage keys
const WORKSPACE_FILES_KEY = 'aqenix_workspace_files_v1';
const ACTIVE_FILE_ID_KEY = 'aqenix_active_file_id_v1';
const CUSTOM_SNIPPETS_KEY = 'aqenix_custom_snippets_v1';
const SAVED_PROJECTS_KEY = 'aqenix_saved_projects_v1';
const IDE_SETTINGS_KEY = 'aqenix_ide_settings_v1';
const CUSTOM_API_KEY_STORAGE = 'aqenix_custom_gemini_key';

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
}

export function loadSharedLinks(): SharedLinkItem[] {
  try {
    const raw = localStorage.getItem(SHARED_LINKS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSharedLinks(links: SharedLinkItem[]): void {
  try {
    localStorage.setItem(SHARED_LINKS_STORAGE_KEY, JSON.stringify(links));
  } catch (e) {
    console.error('Failed to save shared links:', e);
  }
}

export function loadTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function saveTheme(theme: AppTheme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadTerminalTheme(): TerminalTheme {
  try {
    const saved = localStorage.getItem(TERMINAL_THEME_STORAGE_KEY) as TerminalTheme | null;
    if (saved) return saved;
  } catch {
    // ignore
  }
  return 'default';
}

export function saveTerminalTheme(theme: TerminalTheme): void {
  try {
    localStorage.setItem(TERMINAL_THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadLegacyDraft(): string | null {
  try {
    return localStorage.getItem(CODE_DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveLegacyDraft(code: string): void {
  try {
    localStorage.setItem(CODE_DRAFT_STORAGE_KEY, code);
  } catch {
    // ignore
  }
}

export function loadWorkspaceFiles(): WorkspaceFile[] {
  try {
    const raw = localStorage.getItem(WORKSPACE_FILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceFile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback below
  }

  const legacyDraft = loadLegacyDraft();
  const initial = DEFAULT_WORKSPACE_FILES.map((file) => ({ ...file }));
  if (legacyDraft !== null && legacyDraft.trim().length > 0) {
    initial[0] = {
      ...initial[0],
      content: legacyDraft,
      updatedAt: new Date().toISOString()
    };
  }
  return initial;
}

export function saveWorkspaceFiles(files: WorkspaceFile[]): void {
  try {
    localStorage.setItem(WORKSPACE_FILES_KEY, JSON.stringify(files));
  } catch (e) {
    console.error('Failed to save workspace files:', e);
  }
}

export function loadActiveFileId(files: WorkspaceFile[]): string {
  try {
    const saved = localStorage.getItem(ACTIVE_FILE_ID_KEY);
    if (saved && files.some((f) => f.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return files[0]?.id || 'file-main';
}

export function saveActiveFileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_FILE_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function loadCustomSnippets(): SavedSnippet[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SNIPPETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomSnippets(snippets: SavedSnippet[]): void {
  try {
    localStorage.setItem(CUSTOM_SNIPPETS_KEY, JSON.stringify(snippets));
  } catch {
    // ignore
  }
}

export function loadSavedProjects(): SavedProject[] {
  try {
    const raw = localStorage.getItem(SAVED_PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSavedProjects(projects: SavedProject[]): void {
  try {
    localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // ignore
  }
}

export const DEFAULT_IDE_SETTINGS: IdeSettings = {
  fontSize: 14,
  tabSize: 4,
  wordWrap: false,
  autoSave: true,
  terminalTheme: loadTerminalTheme(),
  model: 'gemini-3.6-flash',
  showLineNumbers: true
};

export function loadIdeSettings(): IdeSettings {
  try {
    const raw = localStorage.getItem(IDE_SETTINGS_KEY);
    if (raw) {
      return {
        ...DEFAULT_IDE_SETTINGS,
        ...JSON.parse(raw),
        terminalTheme: loadTerminalTheme()
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_IDE_SETTINGS, terminalTheme: loadTerminalTheme() };
}

export function saveIdeSettings(settings: IdeSettings): void {
  try {
    localStorage.setItem(IDE_SETTINGS_KEY, JSON.stringify(settings));
    saveTerminalTheme(settings.terminalTheme);
  } catch {
    // ignore
  }
}

export function loadCustomApiKey(): string {
  try {
    return localStorage.getItem(CUSTOM_API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveCustomApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(CUSTOM_API_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(CUSTOM_API_KEY_STORAGE);
    }
  } catch {
    // ignore
  }
}
