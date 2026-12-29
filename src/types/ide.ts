export type AppRoute = '/' | '/ide';

export type AppTheme = 'dark' | 'light';

export type TerminalTheme =
  | 'default'
  | 'monokai'
  | 'dracula'
  | 'solarized'
  | 'nord'
  | 'github-light';

export type SidebarSection =
  | 'explorer'
  | 'snippets'
  | 'history'
  | 'projects'
  | 'settings';

export type BottomPanelTab =
  | 'terminal'
  | 'output'
  | 'errors'
  | 'tests'
  | 'logs';

export type ShareExpirationOption = '1h' | '24h' | '7d' | 'never';

export interface WorkspaceFile {
  id: string;
  name: string;
  content: string;
  updatedAt: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  timestamp: string;
  latencyMs?: number;
  status?: 'ok' | 'error';
  filename?: string;
}

export interface SharedLinkItem {
  id: string;
  url: string;
  codeSnippet: string;
  timestamp: string;
  expiresAt: number | null;
  expirationOption: string;
}

export interface SavedSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
  createdAt: string;
  tags: string[];
}

export interface SavedProject {
  id: string;
  name: string;
  description: string;
  files: WorkspaceFile[];
  activeFileId: string;
  savedAt: string;
}

export interface IdeSettings {
  fontSize: number;
  tabSize: 2 | 4;
  wordWrap: boolean;
  autoSave: boolean;
  terminalTheme: TerminalTheme;
  model: string;
  showLineNumbers: boolean;
}

export interface CodeMetrics {
  loc: number;
  sloc: number;
  funcs: number;
  classes: number;
  chars: number;
  complexity: number;
  complexityLabel: string;
  complexityLevel: 'low' | 'moderate' | 'high';
  pep8Score: number;
  lintWarnings: PythonLintWarning[];
}

export interface PythonLintWarning {
  line: number;
  message: string;
  severity: 'warning' | 'info';
}

export interface DebugVar {
  name: string;
  type: string;
  value: string;
  isChanged?: boolean;
}

export interface DebugStep {
  stepNumber: number;
  lineNumber: number;
  codeLine: string;
  scope?: string;
  explanation: string;
  variables: DebugVar[];
  output?: string;
}

export interface ExecutionCodeArtifact {
  language: string;
  code: string;
}

export interface ExecutionRunEntry {
  id: string;
  type: 'run' | 'suggest' | 'profile' | 'tests' | 'format' | 'terminal';
  title: string;
  queryPreview: string;
  filename?: string;
  timestamp: string;
  latencyMs?: number;
  status: 'loading' | 'ok' | 'error';
  markdownHtml?: string;
  rawMarkdown?: string;
  codeArtifacts?: ExecutionCodeArtifact[];
  executionOutcome?: string;
  executionOutput?: string;
  errorMessage?: string;
  sourceCodeSnapshot?: string;
}

export interface ExecutionLogEntry {
  id: string;
  timestamp: string;
  action: string;
  filename: string;
  status: 'success' | 'error' | 'info';
  latencyMs?: number;
  detail: string;
}

export interface TestSuiteResult {
  id: string;
  timestamp: string;
  filename: string;
  testCode: string;
  explanationHtml: string;
  executionStatus: 'generated' | 'running' | 'passed' | 'failed';
  executionOutput?: string;
  latencyMs?: number;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  mode?: 'chat' | 'explain' | 'bugs' | 'improve' | 'example' | 'profile';
  content: string;
  html?: string;
  timestamp: string;
  codeContextName?: string;
  isError?: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
