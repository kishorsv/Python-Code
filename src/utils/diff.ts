export interface DiffRow {
  lineNum?: number;
  text: string;
  type: 'same' | 'removed' | 'added' | 'empty';
}

export function computeLineDiff(
  oldText: string,
  newText: string
): { left: DiffRow[]; right: DiffRow[] } {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  const m = oldLines.length;
  const n = newLines.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0)
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  let i = m;
  let j = n;
  const rawOps: { type: 'same' | 'removed' | 'added'; text: string }[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      rawOps.unshift({ type: 'same', text: oldLines[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      rawOps.unshift({ type: 'added', text: newLines[j - 1] });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      rawOps.unshift({ type: 'removed', text: oldLines[i - 1] });
      i--;
    }
  }

  const left: DiffRow[] = [];
  const right: DiffRow[] = [];

  let oldCounter = 1;
  let newCounter = 1;

  for (const op of rawOps) {
    if (op.type === 'same') {
      left.push({ lineNum: oldCounter++, text: op.text, type: 'same' });
      right.push({ lineNum: newCounter++, text: op.text, type: 'same' });
    } else if (op.type === 'removed') {
      left.push({ lineNum: oldCounter++, text: op.text, type: 'removed' });
      right.push({ text: '', type: 'empty' });
    } else {
      left.push({ text: '', type: 'empty' });
      right.push({ lineNum: newCounter++, text: op.text, type: 'added' });
    }
  }

  return { left, right };
}
