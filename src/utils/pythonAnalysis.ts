import { CodeMetrics, PythonLintWarning } from '../types/ide';

export function calculateCodeMetrics(code: string): CodeMetrics {
  const chars = code.length;
  if (!code.trim()) {
    return {
      loc: 0,
      sloc: 0,
      funcs: 0,
      classes: 0,
      chars: 0,
      complexity: 1,
      complexityLabel: '1 (Low)',
      complexityLevel: 'low',
      pep8Score: 100,
      lintWarnings: []
    };
  }

  const lines = code.split('\n');
  const loc = lines.length;

  let sloc = 0;
  let decisionPoints = 0;
  let funcs = 0;
  let classes = 0;
  const lintWarnings: PythonLintWarning[] = [];

  const decisionRegex = /\b(if|elif|for|while|except|with|assert|and|or)\b/g;
  const funcRegex = /\bdef\s+[a-zA-Z_]\w*/g;
  const classRegex = /\bclass\s+[a-zA-Z_]\w*/g;

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      sloc++;
    }

    const matches = line.match(decisionRegex);
    if (matches) decisionPoints += matches.length;

    const funcMatches = line.match(funcRegex);
    if (funcMatches) funcs += funcMatches.length;

    const classMatches = line.match(classRegex);
    if (classMatches) classes += classMatches.length;

    if (line.includes('\t')) {
      lintWarnings.push({
        line: lineNum,
        message: 'PEP 8: Tab indentation detected (prefer 4 spaces).',
        severity: 'warning'
      });
    }

    if (line.length > 100) {
      lintWarnings.push({
        line: lineNum,
        message: `PEP 8: Line length ${line.length} exceeds 100 characters.`,
        severity: 'info'
      });
    }

    if (/^\s*except\s*:/.test(line)) {
      lintWarnings.push({
        line: lineNum,
        message: 'Bare "except:" catches system exits; specify an exception type.',
        severity: 'warning'
      });
    }
  });

  const complexity = 1 + decisionPoints;
  let complexityLabel = `${complexity} (Low)`;
  let complexityLevel: 'low' | 'moderate' | 'high' = 'low';

  if (complexity >= 11) {
    complexityLabel = `${complexity} (High)`;
    complexityLevel = 'high';
  } else if (complexity >= 6) {
    complexityLabel = `${complexity} (Moderate)`;
    complexityLevel = 'moderate';
  }

  const pep8Score = Math.max(60, 100 - lintWarnings.length * 6);

  return {
    loc,
    sloc,
    funcs,
    classes,
    chars,
    complexity,
    complexityLabel,
    complexityLevel,
    pep8Score,
    lintWarnings
  };
}

export interface HighlightToken {
  type:
    | 'plain'
    | 'comment'
    | 'string'
    | 'keyword'
    | 'builtin'
    | 'number'
    | 'decorator'
    | 'definition'
    | 'operator';
  value: string;
}

const PYTHON_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
  'match',
  'case'
]);

const PYTHON_BUILTINS = new Set([
  'abs',
  'all',
  'any',
  'bin',
  'bool',
  'bytes',
  'callable',
  'chr',
  'dict',
  'dir',
  'divmod',
  'enumerate',
  'filter',
  'float',
  'format',
  'frozenset',
  'getattr',
  'hasattr',
  'hash',
  'hex',
  'id',
  'input',
  'int',
  'isinstance',
  'issubclass',
  'iter',
  'len',
  'list',
  'map',
  'max',
  'min',
  'next',
  'object',
  'oct',
  'open',
  'ord',
  'pow',
  'print',
  'range',
  'repr',
  'reversed',
  'round',
  'self',
  'set',
  'slice',
  'sorted',
  'str',
  'sum',
  'super',
  'tuple',
  'type',
  'vars',
  'zip',
  'Exception',
  'ValueError',
  'TypeError',
  'KeyError',
  'IndexError'
]);

export function tokenizePythonLine(line: string, prevWordWasDefOrClass = false): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;
  let expectDefName = prevWordWasDefOrClass;

  while (i < line.length) {
    const ch = line[i];

    // Comments
    if (ch === '#') {
      tokens.push({ type: 'comment', value: line.slice(i) });
      break;
    }

    // Decorators
    if (ch === '@' && (i === 0 || /^\s+$/.test(line.slice(0, i)))) {
      let end = i + 1;
      while (end < line.length && /[a-zA-Z0-9_.]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'decorator', value: line.slice(i, end) });
      i = end;
      continue;
    }

    // Prefixed strings f"...", r"...", b"..."
    if (
      (ch === 'f' || ch === 'r' || ch === 'b' || ch === 'u' || ch === 'F' || ch === 'R') &&
      (line[i + 1] === '"' || line[i + 1] === "'")
    ) {
      const quote = line[i + 1];
      const triple = line.slice(i + 1, i + 4) === quote.repeat(3);
      let end = i + (triple ? 4 : 2);
      while (end < line.length) {
        if (line[end] === '\\') {
          end += 2;
          continue;
        }
        if (triple) {
          if (line.slice(end, end + 3) === quote.repeat(3)) {
            end += 3;
            break;
          }
        } else if (line[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      tokens.push({ type: 'string', value: line.slice(i, end) });
      i = end;
      expectDefName = false;
      continue;
    }

    // Regular strings
    if (ch === '"' || ch === "'") {
      const quote = ch;
      const triple = line.slice(i, i + 3) === quote.repeat(3);
      let end = i + (triple ? 3 : 1);
      while (end < line.length) {
        if (line[end] === '\\') {
          end += 2;
          continue;
        }
        if (triple) {
          if (line.slice(end, end + 3) === quote.repeat(3)) {
            end += 3;
            break;
          }
        } else if (line[end] === quote) {
          end++;
          break;
        }
        end++;
      }
      tokens.push({ type: 'string', value: line.slice(i, end) });
      i = end;
      expectDefName = false;
      continue;
    }

    // Numbers
    if (
      /[0-9]/.test(ch) &&
      (i === 0 || !/[a-zA-Z0-9_]/.test(line[i - 1]))
    ) {
      let end = i;
      while (end < line.length && /[0-9_xXbBoOa-fA-F.]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'number', value: line.slice(i, end) });
      i = end;
      expectDefName = false;
      continue;
    }

    // Identifiers & keywords
    if (/[a-zA-Z_]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[a-zA-Z0-9_]/.test(line[end])) {
        end++;
      }
      const word = line.slice(i, end);
      if (expectDefName) {
        tokens.push({ type: 'definition', value: word });
        expectDefName = false;
      } else if (PYTHON_KEYWORDS.has(word)) {
        tokens.push({ type: 'keyword', value: word });
        expectDefName = word === 'def' || word === 'class';
      } else if (PYTHON_BUILTINS.has(word)) {
        tokens.push({ type: 'builtin', value: word });
      } else {
        tokens.push({ type: 'plain', value: word });
      }
      i = end;
      continue;
    }

    // Operators
    if (/[+\-*/%=<>!&|^~:]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[+\-*/%=<>!&|^~:]/.test(line[end])) {
        end++;
      }
      tokens.push({ type: 'operator', value: line.slice(i, end) });
      i = end;
      continue;
    }

    // Whitespace & punctuation batch
    let end = i + 1;
    while (
      end < line.length &&
      !/[#"'0-9a-zA-Z_+\-*/%=<>!&|^~:@]/.test(line[end])
    ) {
      end++;
    }
    tokens.push({ type: 'plain', value: line.slice(i, end) });
    i = end;
  }

  return tokens;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
