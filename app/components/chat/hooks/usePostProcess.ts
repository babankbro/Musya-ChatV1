'use client';

import { useCallback } from 'react';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface ProcessedContent {
  content: string;
  charts: unknown[];
  tables: unknown[];
  maps: unknown[];
  codeBlocks: Array<{ code: string; language: string }>;
  followUps: string[];
  planContent: string | null;
}

function cleanJson(raw: string): string {
  return raw
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/,(\s*[\]}])/g, '$1')
    .trim();
}

const FOLLOWUP_HEADER_RE = /(?:คำถามที่เกี่ยวข้อง|คำถามต่อ|คุณอาจสนใจ|ลองถามว่า|ไกด์แนะนำคำถามต่อไป|แนะนำคำถามต่อไป|คำถามแนะนำ|คำถามเพิ่มเติม)/;

function parseFollowUpBlock(block: string): string[] {
  return block.split('\n')
    .map(l => l.replace(/^[ \t]*(?:[-•*]|\d+\.)\s*/, '').replace(/^[ \t]*\[|\]\s*$/g, '').trim())
    .filter(l => l.length > 0);
}

export function usePostProcess() {
  const sanitizeTail = useCallback((text: string): string => {
    return text.replace(/\n{3,}/g, '\n\n').trim();
  }, []);

  const extractFollowUps = useCallback((text: string): { cleanText: string; followUps: string[] } => {
    const followUps: string[] = [];
    let cleanText = text;

    // Split into lines and scan for header + following item lines
    const lines = cleanText.split('\n');
    const keepLines: boolean[] = new Array(lines.length).fill(true);

    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim().replace(/\*{1,2}|_{1,2}/g, '');
      if (FOLLOWUP_HEADER_RE.test(line)) {
        // Collect following [bracket] or bullet lines
        let j = i + 1;
        const items: string[] = [];
        while (j < lines.length) {
          const next = lines[j].trim();
          if (next === '') { j++; continue; }
          // Stop if it looks like normal prose (not a list item or bracket)
          const isBracket = /^\[.+\]$/.test(next);
          const isBullet = /^[-•*]\s+.+/.test(next) || /^\d+\.\s+.+/.test(next);
          if (!isBracket && !isBullet) break;
          const parsed = parseFollowUpBlock(next)[0];
          if (parsed) items.push(parsed);
          j++;
        }
        if (items.length > 0) {
          followUps.push(...items);
          for (let k = i; k < j; k++) keepLines[k] = false;
          i = j;
          continue;
        }
      }
      i++;
    }

    if (followUps.length > 0) {
      cleanText = lines.filter((_, idx) => keepLines[idx]).join('\n').trim();
    } else {
      // Fallback: 2+ consecutive [bracket] lines at end of text
      const standaloneRegex = /\n((?:[ \t]*\[.+\][ \t]*\n?){2,})\s*$/;
      const m = standaloneRegex.exec(cleanText);
      if (m) {
        const items = m[1].split('\n')
          .map(l => l.replace(/^[ \t]*\[|\][ \t]*$/g, '').trim())
          .filter(l => l.length > 3);
        followUps.push(...items);
        cleanText = cleanText.replace(m[0], '').trim();
      }
    }

    return { cleanText: cleanText.trim(), followUps: followUps.slice(0, 4) };
  }, []);

  const extractPlanContent = useCallback((text: string): { cleanText: string; planContent: string | null } => {
    const planPattern = /```(?:plan|markdown:plan)\n([\s\S]*?)```/;
    const match = planPattern.exec(text);
    if (!match) return { cleanText: text, planContent: null };
    return { cleanText: text.replace(match[0], '').trim(), planContent: match[1].trim() };
  }, []);

  const processContent = useCallback((rawText: string): ProcessedContent => {
    const charts: unknown[] = [];
    const tables: unknown[] = [];
    const maps: unknown[] = [];
    const codeBlocks: Array<{ code: string; language: string }> = [];

    let content = rawText;

    // Extract ```json:chart``` and ```json:chart-ai```
    content = content.replace(/```json:chart(?:-ai)?\s*\n?([\s\S]*?)```/gi, (match, p1) => {
      try {
        charts.push(JSON.parse(cleanJson(p1)));
        return `<ChartAI index="${charts.length - 1}" />`;
      } catch { return match; }
    });

    // Extract ```json:table``` and ```json:table-ai```
    content = content.replace(/```json:table(?:-ai)?\s*\n?([\s\S]*?)```/gi, (match, p1) => {
      try {
        tables.push(JSON.parse(cleanJson(p1)));
        return `<TableAI index="${tables.length - 1}" />`;
      } catch { return match; }
    });

    // Extract ```json:map``` and ```json:map-ai```
    content = content.replace(/```json:map(?:-ai)?\s*\n?([\s\S]*?)```/gi, (match, p1) => {
      try {
        maps.push(JSON.parse(cleanJson(p1)));
        return `<MapAI index="${maps.length - 1}" />`;
      } catch { return match; }
    });

    // Auto-detect plain ```json``` blocks by shape
    content = content.replace(/```json\s*\n?([\s\S]*?)```/gi, (match, p1) => {
      try {
        const parsed = JSON.parse(cleanJson(p1));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return match;

        const rawType = String(parsed.type || '').toLowerCase();

        // Detect chart shape
        const isChartByType = ['bar', 'line', 'pie', 'doughnut', 'chart'].includes(rawType);
        const hasChartShape =
          (Array.isArray(parsed?.data?.labels) && Array.isArray(parsed?.data?.datasets)) ||
          (Array.isArray(parsed?.labels) && Array.isArray(parsed?.datasets));
        if (isChartByType || hasChartShape) {
          const chartObj = parsed.chart && typeof parsed.chart === 'object' ? parsed.chart : parsed;
          charts.push(chartObj);
          return `<ChartAI index="${charts.length - 1}" />`;
        }

        // Detect table shape
        const isTableByType = rawType === 'table';
        const hasTableShape = Array.isArray(parsed?.rows) || Array.isArray(parsed?.data) || Array.isArray(parsed?.items);
        if (isTableByType || hasTableShape) {
          const tableObj = parsed.table && typeof parsed.table === 'object' ? parsed.table : parsed;
          tables.push(tableObj);
          return `<TableAI index="${tables.length - 1}" />`;
        }

        // Detect map shape
        const isMapByType = rawType === 'map';
        const hasMapShape = Array.isArray(parsed?.points);
        if (isMapByType || hasMapShape) {
          maps.push(parsed);
          return `<MapAI index="${maps.length - 1}" />`;
        }

        return match;
      } catch { return match; }
    });

    // Extract GFM pipe tables (| col | col | syntax)
    content = content.replace(/(?:^|\n)((?:\|[^\n]+\|\n)+\|[-| :]+\|\n(?:\|[^\n]+\|\n?)*)/g, (_match, block: string) => {
      const lines = block.trim().split('\n').filter(Boolean);
      if (lines.length < 3) return _match;
      const parseRow = (line: string): string[] =>
        line.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const separatorIdx = lines.findIndex((l: string) => /^\|[-| :]+\|$/.test(l.trim()));
      if (separatorIdx < 1) return _match;
      const headers = parseRow(lines[0]);
      const dataRows = lines.slice(separatorIdx + 1).map(parseRow);
      tables.push({ headers, rows: dataRows });
      return `\n<TableAI index="${tables.length - 1}" />\n`;
    });

    // Extract remaining code blocks
    content = content.replace(/```(\w+)?\s*\n?([\s\S]*?)```/g, (match, langRaw, code) => {
      const language = (langRaw || '').toLowerCase();
      if (language === 'markdown' || language === 'md') return code;
      codeBlocks.push({ code, language });
      return `<CodeBlockAI index="${codeBlocks.length - 1}" />`;
    });

    // Clean up
    content = sanitizeTail(content);
    const { cleanText: afterFollowUps, followUps } = extractFollowUps(content);
    const { cleanText: afterPlan, planContent } = extractPlanContent(afterFollowUps);

    return {
      content: afterPlan,
      charts,
      tables,
      maps,
      codeBlocks,
      followUps,
      planContent,
    };
  }, [sanitizeTail, extractFollowUps, extractPlanContent]);

  return { sanitizeTail, extractFollowUps, extractPlanContent, processContent };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
