'use client';

import { memo } from 'react';
import Markdown from 'markdown-to-jsx';

interface MarkdownProps {
  children: string;
  className?: string;
}

export const MarkdownRenderer = memo(function MarkdownRenderer({ children, className }: MarkdownProps) {
  const sanitized = children
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .trim();

  return (
    <div className={`markdown-body ${className || ''}`}>
      <Markdown>{sanitized}</Markdown>
    </div>
  );
});
