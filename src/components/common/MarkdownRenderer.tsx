import React, { useMemo } from 'react';
import { marked } from 'marked';
import { PythonCodeBlock } from './PythonCodeBlock';

interface MarkdownRendererProps {
  rawMarkdown?: string;
  fallbackHtml?: string;
  compactCode?: boolean;
  onApplyCode?: (code: string) => void;
  onDebugCode?: (code: string) => void;
  onRunCode?: (code: string) => void;
}

type Segment =
  | { kind: 'md'; content: string }
  | { kind: 'code'; lang: string; content: string };

function splitFencedCodeBlocks(markdown: string): Segment[] {
  const regex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    if (match.index > lastIndex) {
      const textPart = markdown.slice(lastIndex, match.index).trim();
      if (textPart) {
        segments.push({ kind: 'md', content: textPart });
      }
    }
    segments.push({
      kind: 'code',
      lang: (match[1] || 'python').toLowerCase(),
      content: match[2].replace(/\n$/, '')
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < markdown.length) {
    const rest = markdown.slice(lastIndex).trim();
    if (rest) {
      segments.push({ kind: 'md', content: rest });
    }
  }

  return segments;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  rawMarkdown,
  fallbackHtml,
  compactCode = false,
  onApplyCode,
  onDebugCode,
  onRunCode
}) => {
  const segments = useMemo(() => {
    if (!rawMarkdown) return null;
    return splitFencedCodeBlocks(rawMarkdown);
  }, [rawMarkdown]);

  if (!segments) {
    if (!fallbackHtml) return null;
    return (
      <div
        className="aq-markdown"
        dangerouslySetInnerHTML={{ __html: fallbackHtml }}
      />
    );
  }

  return (
    <div className="space-y-2">
      {segments.map((seg, idx) => {
        if (seg.kind === 'code') {
          return (
            <PythonCodeBlock
              key={idx}
              code={seg.content}
              label={seg.lang || 'python'}
              compact={compactCode}
              onApply={onApplyCode}
              onDebug={onDebugCode}
              onRun={onRunCode}
            />
          );
        }
        const html = marked.parse(seg.content, { async: false }) as string;
        return (
          <div
            key={idx}
            className="aq-markdown"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </div>
  );
};
