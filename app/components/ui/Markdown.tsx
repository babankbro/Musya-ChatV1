'use client';

import { memo } from 'react';
import MarkdownToJsx from 'markdown-to-jsx';
import { ChartRenderer } from '../chat/chatMessage/ChartRenderer';
import { TableRenderer } from '../chat/chatMessage/TableRenderer';
import { CodeBlock } from '../chat/chatMessage/CodeBlock';

if (typeof window !== 'undefined') {
  const _origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('is using incorrect casing')) return;
    _origError(...args);
  };
}

interface MarkdownProps {
  children: string;
  className?: string;
  charts?: unknown[];
  tables?: unknown[];
  maps?: unknown[];
  codeBlocks?: Array<{ code: string; language: string }>;
}

function parseGfmTables(text: string, tablesBucket: unknown[]): string {
  const tableBlockRegex = /(?:^|\n)((?:\|[^\n]+\|\n)+\|[-| :]+\|\n(?:\|[^\n]+\|\n?)*)/g;
  return text.replace(tableBlockRegex, (_match, block: string) => {
    const lines = block.trim().split('\n').filter(Boolean);
    if (lines.length < 3) return _match;

    const parseRow = (line: string): string[] =>
      line.replace(/^\||\|$/g, '').split('|').map(c => c.trim());

    const separatorIdx = lines.findIndex(l => /^\|[-| :]+\|$/.test(l.trim()));
    if (separatorIdx < 1) return _match;

    const headers = parseRow(lines[0]);
    const dataRows = lines.slice(separatorIdx + 1).map(parseRow);

    tablesBucket.push({ headers, rows: dataRows });
    return `\n<TableAI index="${tablesBucket.length - 1}" />\n`;
  });
}

const NonMemoizedMarkdown = ({ children, className, charts, tables, maps, codeBlocks }: MarkdownProps) => {
  const inlineTables: unknown[] = [...(tables ?? [])];

  const base = typeof children === 'string'
    ? children
        .replace(/<\/?markdown[^>]*>/gi, '')
        .replace(/<\/?md[^>]*>/gi, '')
        .replace(/<thought[^>]*>[\s\S]*?<\/thought>/gi, '')
        .replace(/<\/?thought[^>]*>/gi, '')
        .replace(/^thought\s+[\s\S]*?(\n\n|$)/i, '')
        .replace(/\n?thought[:\s][\s\S]*?(\n\n|$)/gi, '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/\]\s*\[/g, '][')
        .replace(/\[([^\]]+)\]\n+\s*\(/g, '[$1](')
        .replace(/\[([^\]]+)\]\s*\((https?:\/\/[^)]+)\)/g, (_match, title: string, url: string) => {
          const cleanUrl = url.replace(/\s+/g, '');
          return `[${title.trim()}](${cleanUrl})`;
        })
        .replace(/\[([^\]]+)\]\s*\((https?:\/\/[^\s\n)]+)\)/g, '[$1]($2)')
        .replace(/(\)|25\d{2}|20\d{2})\s+(\[\d+\])/g, '$1\n\n$2')
    : children;

  const sanitized = parseGfmTables(base, inlineTables);

  return (
    <div className={`markdown-body ${className ?? ''}`}>
      <MarkdownToJsx
        options={{
          forceBlock: true,
          overrides: {
            ChartAI: {
              component: ({ index }: { index: string }) => {
                const idx = parseInt(index);
                const data = charts?.[idx];
                return data ? <ChartRenderer chartData={data} /> : null;
              }
            },
            TableAI: {
              component: ({ index }: { index: string }) => {
                const idx = parseInt(index);
                const data = inlineTables[idx];
                return data ? <TableRenderer tableData={data} /> : null;
              }
            },
            CodeBlockAI: {
              component: ({ index }: { index: string }) => {
                const idx = parseInt(index);
                const data = codeBlocks?.[idx];
                return data ? <CodeBlock code={data.code} language={data.language} /> : null;
              }
            },
            code: {
              component: ({ className: cn, children: c, ...props }: { className?: string; children: React.ReactNode }) => {
                const match = /language-(\w+)/.exec(cn || '');
                const isBlock = cn && cn.includes('language-');
                return isBlock ? (
                  <pre className={`${cn} text-sm w-[80dvw] md:max-w-[500px] overflow-x-scroll bg-zinc-100 p-3 rounded-lg mt-2 dark:bg-zinc-800`}>
                    <code className={match ? match[1] : ''}>{c}</code>
                  </pre>
                ) : (
                  <code className={`${cn || ''} text-sm bg-zinc-100 dark:bg-zinc-800 py-0.5 px-1 rounded-md`} {...props}>
                    {c}
                  </code>
                );
              }
            },
            table: {
              component: ({ children }: { children: React.ReactNode }) => (
                <div className="overflow-x-auto my-3 rounded-lg border border-gray-200">
                  <table className="min-w-full border-collapse text-sm">{children}</table>
                </div>
              )
            },
            thead: { component: 'thead', props: { className: 'bg-purple-50' } },
            tbody: { component: 'tbody', props: { className: 'bg-white divide-y divide-gray-100' } },
            tr: { component: 'tr', props: { className: 'hover:bg-purple-50/30 transition-colors' } },
            th: { component: 'th', props: { className: 'px-4 py-2 text-left font-bold text-gray-700 border-b-2 border-purple-100 bg-purple-50/50 uppercase text-xs tracking-wider' } },
            td: { component: 'td', props: { className: 'px-4 py-2 text-gray-700 border-r border-gray-50 last:border-r-0 text-sm' } },
            ol: { component: 'ol', props: { className: 'list-decimal list-outside ml-4' } },
            li: { component: 'li', props: { className: 'py-1' } },
            ul: { component: 'ul', props: { className: 'list-disc list-outside ml-4' } },
            strong: { component: 'span', props: { className: 'font-semibold' } },
            a: { component: 'a', props: { className: 'text-blue-600 hover:text-blue-800 transition-colors underline decoration-blue-300 underline-offset-2', target: '_blank', rel: 'noreferrer' } },
            h1: { component: 'h1', props: { className: 'text-3xl font-semibold mt-6 mb-2' } },
            h2: { component: 'h2', props: { className: 'text-2xl font-semibold mt-6 mb-2' } },
            h3: { component: 'h3', props: { className: 'text-xl font-semibold mt-6 mb-2' } },
            h4: { component: 'h4', props: { className: 'text-lg font-semibold mt-6 mb-2' } },
            h5: { component: 'h5', props: { className: 'text-base font-semibold mt-6 mb-2' } },
            h6: { component: 'h6', props: { className: 'text-sm font-semibold mt-6 mb-2' } },
          }
        }}
      >
        {sanitized as string}
      </MarkdownToJsx>
    </div>
  );
};

export const MarkdownRenderer = memo(NonMemoizedMarkdown);
